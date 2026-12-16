// Coordinates for the hall are relative to the copperplate. Film and interaction
// use the same engravings. No bottle is included in any of the film plates.
function midnightBall() {
  const {sin, cos, PI, min, max, abs} = Math;
  const clamp=x=>min(1,max(0,x));
  const ease=(v,a=0,b=1)=>{const x=clamp((v-a)/(b-a));return x*x*(3-2*x)};
  const plates={};
  const ready=Promise.all(['noir','etch','lineguest','wing','blackhost'].map(async name=>{
    const img=new Image();img.src=(['noir','etch'].includes(name)?'bal/':'nocturne/')+name+'.webp';await img.decode();
    if(name!=='etch'&&name!=='noir'){plates[name]=img;return}
    // Warm umber in the architecture only. The ivory flames and the
    // jewellery are exposed separately, and the perfumes keep their colours.
    const scene=document.createElement('canvas');
    scene.width=img.naturalWidth;scene.height=img.naturalHeight;
    const ink=scene.getContext('2d');
    ink.filter=name==='etch'?'contrast(1.138) brightness(.84) saturate(1.13)':'contrast(1.094) brightness(.84) saturate(1.13)';
    ink.drawImage(img,0,0);ink.filter='none';
    ink.globalCompositeOperation='multiply';ink.fillStyle='#fff3de';
    ink.fillRect(0,0,scene.width,scene.height);
    plates[name]=scene;
  }));
  const colors=['#f5ceb2','#c9c7c2','#f3b45c','#f99b98','#c3dda0','#e56351','#e8b362'];
  function stroke(c,pts,w,color){
    if(!pts.length)return;
    c.beginPath();c.moveTo(...pts[0]);
    for(let j=1;j<pts.length;j++)c.lineTo(...pts[j]);
    c.strokeStyle=color;c.lineWidth=w;c.stroke();
  }
  function bead(c,x,y,r,shade){
    c.fillStyle=shade;c.beginPath();c.arc(x,y,r,0,PI*2);c.fill();
  }
  function shine(c,x,y,r,alpha,light='255,197,115'){
    if(alpha<.001)return;
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,'rgba('+light+','+alpha+')');g.addColorStop(.26,'rgba('+light+','+alpha*.32+')');
    g.addColorStop(1,'rgba('+light+',0)');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);
  }
  const lace=document.createElement('canvas'),inkLayer=lace.getContext('2d');
  function cut(c,i,x,y,width,progress=1,t=0,living=false){
    const {rect:[l,b,r,d],edge}=nocturneForms[i],w=r-l,h=d-b;
    if(progress<=0||!plates.blackhost)return;
    if(progress<1){stitch(c,i,x,y,width,progress,t);return}
    c.save();c.translate(x-width/2,y-width*h/w/2);c.scale(width/w,width/w);
    c.lineCap=c.lineJoin='round';
    c.save();c.globalCompositeOperation='screen';
    const source=i===6?plates.blackhost:plates.lineguest;
    const open=i===5&&living?.041*Math.pow(.5+.5*sin(t*3.1),2):0;
      function plate(source){
        if(!open){c.drawImage(source,l,b,w,h,0,0,w,h);return}
        for(const dir of [-1,1]){
          const start=dir===1?w/2-1:0;
          c.save();c.translate(w*.5,h*.873);c.rotate(-dir*open);c.translate(-w*.5,-h*.873);
          c.drawImage(source,l+start,b,w/2+1,h,start,0,w/2+1,h);c.restore();
        }
      }
    plate(source);
    if(i!==6){c.globalAlpha*=living?.41:.52;plate(plates.wing)}
    c.restore();
    if(living&&progress>.55){
      c.save();
      const phase=t*1.66,beat=(sin(phase)+1)/2;
      c.globalAlpha*=ease(progress,.55,1);
      if(i===2){
        const yy=h*(.45+.24*ease((t/3)%1));
        shine(c,w*.5,yy,26,.76);bead(c,w*.5,yy,4,'#ffdc94');
      }else if(i===3){
        for(let j=0;j<11;j++){
          const u=(j*.37+t*.45)%1;
          c.beginPath();c.arc(w*(.1+j*.078),h*(.49-.45*u),3+u*5,0,2*PI);
          c.strokeStyle='rgba(255,214,180,'+sin(PI*u)*.83+')';c.lineWidth=1.6;c.stroke();
        }
      }else if(i===1){
        for(let j=0;j<7;j++)stroke(c,Array.from({length:61},(_,k)=>[w*(.26+k*.0118),h*(.53+.064*sin(k*.14+j*.6-phase)+.1*cos(phase+j)-k*.004)]),.88,'#cfc2bc98');
      }else if(i===0){
        for(const m of [.27,.71]){c.save();c.translate(w*m,h*.46);c.rotate(-.7);
          const g=c.createLinearGradient(-130,0,130,0);
          g.addColorStop(0,'#fff0');g.addColorStop(.46,'#fff0');g.addColorStop(.54,'#ffe0b78a');g.addColorStop(.6,'#fff0');g.addColorStop(1,'#fff0');
          c.beginPath();c.ellipse(0,0,w*.135,h*.31,0,0,PI*2);c.clip();c.fillStyle=g;c.fillRect(-300+beat*300,-150,280,300);c.restore()}
      }else if(i===4){
        for(let j=0;j<8;j++){
          const u=(j*.09+phase*.22)%1;
          shine(c,w*(.15+u*.67),h*(.47-.3*u+.16*cos(j)),9,.7*sin(u*PI),'228,252,185');
        }
      }else if(i===5){
        for(const sign of [-1,1])for(let j=0;j<3;j++){
          const u=(.98+phase*.25-j*.13)%1;
          stroke(c,Array.from({length:42},(_,n)=>{const v=n*u/41;return [w*(.5+sign*.46*v),h*(.71-.5*v-.14*sin(v*PI)+j*.066-.13*beat*v)]}),1.5,'#fcbe73c9')
        }
      }
      if(i===6)shine(c,w/2,h*.2,50,.36+beat*.25);
      const pt=edge[Math.floor(((t*.24)%1)*(edge.length-1))];
      shine(c,pt[0],pt[1],23,.7);bead(c,pt[0],pt[1],1.8,'#ffe5ad');
      c.restore();
    }
    c.restore();
  }
  const tau=2*PI, step=tau/7, mix=(a,b,f)=>a+(b-a)*f;
  const ids=[3,2,0,1,4,5,6], angles=ids.map((_,j)=>(j-2.5)*step);
  const xyz=(angle,r=.798,y=0)=>[sin(angle)*r,y,cos(angle)*r];
  const faces=[];
  let table;
  const prepared=ready.then(()=>{
    table=roundMarquetry();ballDoor.prepare();
    nocturneForms.forEach(({rect:[l,t,r,b]},id)=>{
      const tex=document.createElement('canvas');tex.width=r-l;tex.height=b-t;
      const g=tex.getContext('2d',{willReadFrequently:true});cut(g,id,tex.width/2,tex.height/2,tex.width,1);
      try{
        const picture=g.getImageData(0,0,tex.width,tex.height),v=picture.data;
        for(let i=0;i<v.length;i+=4){
          const light=max(v[i],v[i+1],v[i+2]);
          v[i+3]*=clamp((light-6)/36);
        }
        g.putImageData(picture,0,0);
      }catch{}
      faces.push(tex);
    });
  });
  // The lens follows the silk across the room and settles over the centre.
  // Each mask has its own three-second drawing clock. The last stroke
  // sets the earliest moment at which the glasses can leave the lacquer.
  const order=[3,5,2,4,0,1];
  const cue={draw:5,interval:.4,trace:3,guestHold:1,hold:3};
  const firstStroke=n=>cue.draw+cue.interval*n;
  const guestAge=(t,n)=>4.83*clamp((t-firstStroke(n))/cue.trace);
  cue.painted=firstStroke(order.length-1)+cue.trace;
  cue.raise=cue.painted+.2;
  cue.contact=cue.raise+.9;
  cue.seated=cue.painted+2.1;
  cue.bell=cue.seated+cue.guestHold;
  cue.reform=cue.bell+1.81;
  cue.portrait=cue.bell+3.1;
  cue.crowned=cue.bell+5;
  cue.end=cue.bell+10.9;
  // The outermost pair finishes last. Only the complete crown counts towards the hold.
  cue.spread=cue.crowned-1.72;
  cue.release=cue.crowned+cue.hold;
  function fanOpening(t,k){
    return ease(t,cue.spread+.085*k,cue.crowned-.23*(1-k))
  }
  const toastAt=t=>ease(t,cue.raise,cue.contact-.05)*(1-ease(t,cue.contact+.19,cue.seated-.04));
  // Waltz of the Flowers, 105.245 s into the recording. Each key is
  // [music, stage time, speed]. At the turns the two arcs share a tangent.
  // Only the film uses this clock. The interactive table keeps real time.
  const waltz=[
    [0,0,.48],[.37,.25,1.10],[.83,.91,1.27],[1.32,1.36,.63],
    [1.615,1.51,.55],[2.01,1.78,.91],[2.70,2.62,1.52],[3.12,3.27,1.15],
    [3.725,3.76,.62],[4.14,4.02,.81],[4.765,4.67,1.05],
    [5.135,5,1.01],[5.46,5.4,1.13],[5.82,5.8,1.02],
    [6.215,6.2,1.06],[6.565,6.6,1.12],[6.93,7,1.07],
    [7.285,7.47,1.33],[8.34,8.61,.77],[9.42,9.51,1.09],[9.94,10,.60],
    [10.125,10.09,.34],[10.60,10.2,.29],[11.075,10.44,.67],
    [11.445,10.70,.54],[11.825,10.82,.36],[12.135,11.10,1.23],
    [12.295,11.23,.58],[12.48,11.42,1.55],[12.81,12.10,1.5],
    [13.20,12.53,.91],[13.63,13.10,1.58],[13.96,13.62,1.49],
    [14.47,14.28,1.14],[14.965,14.91,1.23],[15.60,15.83,.96],
    [16.27,16.20,.44],[16.55,16.38,1.0],[16.85,16.87,1.62],
    [17.12,17.31,1.20],[17.74,17.85,.72],[18.075,18.1,.85],
    [19.08,19.02,1.14],[20.12,20.36,.98],[21.115,21.10,.65],
    [21.51,21.39,1.06],[21.805,21.96,2.08],[22.125,22.48,1.22],
    [22.83,23.25,.79],[23.62,23.79,.49],[24,24,.73]
  ];
  function filmTime(clock){
    const i=waltz.findIndex(k=>k[0]>clock);
    if(i<=0)return i===0?0:cue.end;
    const [a,x,u]=waltz[i-1],[b,y,v]=waltz[i],d=b-a,q=(clock-a)/d;
    return x+(y-x)*q*q*(3-2*q)+d*q*(1-q)*(u*(1-q)-v*q)
  }
  function camera(w,h,t,focus){
    const u=min(h,w/1.54);
    const approach=ease(t,2.03,4.02);
    // Keep all six seats framed as the guests turn into feathers.
    // Follow the barbs inwards only once the eyes have finished closing.
    const approachCrown=.077*ease(t,cue.bell+.03,cue.bell+1.93)+.923*ease(t,cue.bell+1.68,cue.portrait);
    const close=approachCrown*(1-ease(t,cue.release,cue.end-.06));
    // A single short arc around the clasp. The lens settles as the fan opens.
    const hold=ease(t,cue.crowned,cue.release);
    const breath=sin(PI*hold);
    const pan=(2*hold-1)*close*(1-ease(t,cue.release,cue.release+1.35));
    const reveal=ease(t,3.45,cue.painted),toast=toastAt(t);
    // Follow the ribbon in a single travelling arc. Follow the raised
    // glasses from below, then straighten over the table before the turn.
    const arc=ease(t,3.55,5.74)-2*ease(t,5.74,8.58)+ease(t,8.58,10.26);
    const lift=ease(t,10.34,10.83)*(1-ease(t,10.83,11.18));
    const orbit=-.099*ease(t,1.79,3.14)*(1-ease(t,3.19,4.55))+.068*pan+.061*arc;
    const drift=ease(t,2.94,5.12)*(1-ease(t,cue.raise,cue.seated));
    // Enter above the round table, then lower the lens into the toast.
    const overlook=(2.5*PI/180)*ease(t,1.71,3.31)*(1-ease(t,cue.raise,cue.contact-.04));
    const e=.23+overlook+.191*approach+.069*reveal-.18*close-.305*focus-.135*toast+.017*breath+.027*arc-.048*lift;
    const d=4.6-1.35*close-1.22*focus-.35*toast-.33*lift;
    const k=u*(1-.45*overlook)*(.456+.157*approach+.041*drift+1.105*close+.313*focus+.138*toast+.043*lift);
    let ox=w*.5-orbit*u*.35,oy=h*.571+u*(-.619*overlook+.04*(1-approach)+.054*focus+.039*toast+.057*drift*(1-reveal)-.024*reveal*drift);
    function P(x,y,z,local=false){
      const depth=local?z:z*cos(orbit)+x*sin(orbit);
      const side=local?x:x*cos(orbit)-z*sin(orbit);
      const scale=d*k/(d-depth*cos(e)-y*sin(e));
      return {x:ox+side*scale,y:oy+(depth*sin(e)-y*cos(e))*scale,k:scale,z:depth};
    }
    const host=P(0,.088,-.785);
    ox+=(w*.5-host.x)*close+.011*u*breath*sin(2*PI*hold);
    oy+=(h*.558-host.y)*close-.008*u*breath;
    return Object.assign(P,{cx:ox,cy:oy,orbit,drift,breath,pan,overlook,fraction:cos(e)/d,close,focus,height:e});
  }
  // Each rain stroke is a short exposure of its own trajectory. Independent
  // seeds keep near and far rain out of step, even during a long held shot.
  const seed=i=>{const v=sin(i*51.77+46)*19387.681;return v-Math.floor(v)};
  const drops=Array.from({length:255},(_,i)=>{
    const z=seed(i*6+2)**2;
    return {x:seed(i*6),offset:seed(i*6+1),depth:z,speed:.38+z*.62+seed(i*6+3)*.23,
      slope:.045+seed(i*6+4)*.058,weight:.55+seed(i*6+5)*.45};
  });
  function rainTime(t){
    if(t<cue.bell-.19)return t;
    const x=t-(cue.bell-.19);
    if(x<.38)return cue.bell-.19+x*(1-x/.38);
    if(x<2.1)return cue.bell-.19-(x-.38);
    if(x<2.68)return cue.bell-1.91-(x-2.1)*(1-(x-2.1)/.58);
    return cue.bell-1.91+x-2.68;
  }
  function rainfall(g,x,y,w,h,t,alpha,near=false){
    if(alpha<=0)return;
    g.save();g.translate(x,y);g.strokeStyle=near?'#ebd8be':'#ebd9c0';
    const clock=near?t:rainTime(t);
    const n=near?min(drops.length,Math.ceil(w*.132)):92;
    for(let i=0;i<n;i++){
      const {offset,speed,slope,depth,weight,x:a}=drops[i];
      const v=clock*speed*(near?.94:.68)+offset;
      const cycle=Math.floor(v),phase=v-cycle;
      const u=(a+.61803399*cycle)%1;
      const xx=w*(u*1.12-.025)-h*phase*slope,yy=h*phase;
      const len=h*speed*(near?.019:.016);
      g.globalAlpha=alpha*(.085+depth*.195)*weight*min(1,phase*9,(1-phase)*8);
      g.lineWidth=(near?.42:.57)+depth*.69;
      g.beginPath();g.moveTo(xx,yy);g.lineTo(xx+len*slope,yy-len);g.stroke();
    }
    g.restore()
  }
  function salon(g,w,h,t,P){
    const s=max(w/1672,h/941)*(1.18+.019*P.drift+.044*P.close+.031*P.focus+.012*P.breath);
    const x=(w-1672*s)*.5-P.orbit*.14*h-P.pan*.021*h,y=(h-941*s)*.806+.005*h*P.breath;
    g.drawImage(plates.etch,x,y,1672*s,941*s);
    const moon=[x+729*s,y+289*s];
    shine(g,...moon,s*140,.105+.018*sin(t*1.3));
    g.save();g.translate(x,y);g.scale(s,s);
    g.beginPath();g.moveTo(535,748);g.lineTo(535,342);g.arc(835,342,300,PI,tau);g.lineTo(1135,748);g.clip();
    rainfall(g,540,94,608,670,t,.81+1.42*ease(t,cue.bell-.15,cue.bell+.42)*(1-ease(t,cue.bell+2.51,cue.bell+3.18)));
    g.restore();
    for(let j=0;j<45;j++){
      const x=w*(j*.693%1),q=(t*.025+j*.551)%1,y=h*(.74-q*.68);
      g.globalAlpha=sin(PI*q)**2*.24;bead(g,x+4*sin(j+t*.49),y,j%7?.69:1.02,'#fbd79e')
    }
    g.globalAlpha=1;
    return moon;
  }
  function portal(w,h,t){
    const near=ease(t,.02,1.31),advance=clamp((t-1.26)/2.44);
    const vanishing=max(w/1672,h/941)*56;
    const r=vanishing*Math.pow(h*.315/vanishing,near)*(1+.064*ease(t,.91,2.23))/(1-.909*advance*advance);
    return {x:w*.5,y:h*(.567-.104*near),r,open:ease(t,1.49,3.07)};
  }
  function entrance(g,w,h,t){
    const {x,y,r,open}=portal(w,h,t);
    const s=r/56;
    g.save();
    g.beginPath();g.rect(-1,-1,w+2,h+2);
    g.moveTo(x-r,y+1.65*r);g.lineTo(x-r,y-.18*r);
    g.arc(x,y-.18*r,r,PI,tau);g.lineTo(x+r,y+1.65*r);g.closePath();g.clip('evenodd');
    g.fillStyle='#080507';g.fillRect(0,0,w,h);
    g.drawImage(plates.noir,x-836*s,y+1.65*r-626*s,s*1672,s*941);
    const shade=ease(t,.39,1.33);
    g.fillStyle='rgba(4,1,1,'+(.82*shade)+')';g.fillRect(0,0,w,h);
    g.restore();
    ballDoor(g,x,y,r,t,open,ease(t,.46,1.45));
    // The crown catches the light before the clasp releases. The leaves
    // start travelling while the observer is still standing on the step.
    const glint=(x0,y0,len,f)=>{
      if(f<.002)return;
      shine(g,x0,y0,len*.52,.64*f);
      g.save();g.translate(x0,y0);g.scale(1,.032);
      shine(g,0,0,len,f*.84,'255,228,167');g.restore()
    };
    glint(x,y-1.12*r,r*.62,Math.exp(-(((t-1.19)/.223)**2)));
    glint(x,y,r*1.12,Math.exp(-(((t-1.53)/.24)**2)));
    shine(g,x,y,h*.92,.33*sin(PI*ease(t,1.51,3.55))**4);
    rainfall(g,0,0,w,h,t,.78*(1-ease(t,1.12,2.29)),true);
  }
  // Cubic leads are keyed to the original guest plate at 880px and the host at 500px.
  const nibs=[
    [[186,174,156,120,118,150,92,151,116,180,144,195,186,174],[250,174,273,124,330,153,351,151,326,175,307,196,250,174],[220,105,151,47,48,121,94,202,120,260,185,226,215,207],[220,105,275,51,389,110,345,200,315,271,198,229,187,168],[221,104,186,138,176,168,215,207],[232,102,250,153,202,170,213,201]],
    [[480,159,517,146,556,105,608,165,575,181,540,202,489,157],[651,173,683,111,733,153,751,158,711,208,690,181,651,173],[478,200,484,177,538,253,604,173,671,134,735,256,841,191],[476,122,555,46,569,117,678,92,780,51,768,148,841,88],[466,91,448,101,459,154,479,201],[461,136,592,25,602,240,794,203]],
    [[175,444,145,370,84,424,64,414,90,448,121,456,175,444],[263,444,292,371,351,424,373,414,350,448,310,456,263,444],[176,439,169,306,35,321,47,281,17,308,39,391,62,475],[262,439,270,306,403,321,394,281,426,308,402,391,376,475],[191,347,188,393,252,398,251,469],[251,347,252,393,190,397,190,469],[178,450,153,494,98,529,82,538],[262,450,286,494,343,529,353,538]],
    [[616,463,588,374,544,442,506,431,537,471,573,472,616,463],[682,463,713,370,752,437,790,431,775,472,723,483,682,463],[647,490,607,446,570,524,517,482,460,436,502,396,539,397],[647,490,685,445,732,524,775,485,830,441,778,345,721,409],[618,452,581,370,640,337,566,319,476,295,535,394,470,370],[682,454,712,397,655,363,728,297,694,259,680,292,713,325]],
    [[199,768,187,679,126,751,90,728,117,764,147,774,199,768],[253,768,266,679,320,749,358,720,335,763,303,773,253,768],[80,688,173,630,233,617,287,567],[80,688,151,632,283,648,368,658],[80,688,170,651,260,743,382,697],[80,688,111,643,131,613,118,570],[80,688,43,774,125,807,111,851]],
    [[625,764,597,662,544,729,493,715,530,778,586,741,625,764],[643,764,668,662,724,729,774,715,738,778,682,741,643,764],[634,779,636,580,427,666,454,588],[634,779,635,580,854,666,834,588],[626,755,580,622,439,755,431,626],[643,755,704,622,847,755,850,626],[634,779,571,720,516,853,457,704],[634,779,695,720,754,853,826,704]],
    [[226,179,187,68,98,159,53,117,130,227,184,146,226,179],[276,179,300,68,396,159,445,117,371,227,317,146,276,179],[225,185,239,35,59,139,17,44,10,122,74,277,225,185],[277,185,261,35,439,139,485,44,489,122,426,277,277,185],[185,94,191,16,307,16,311,94],[185,94,235,91,273,91,311,94]]
  ];
  function stitch(g,id,x,y,W,q,t){
    const {rect:[l,b,r,d]}=nocturneForms[id],w=r-l,h=d-b;
    const z=id===6?500/721:880/1254;
    const paths=goldChasing[id];
    g.save();g.translate(x-W*.5,y-W*.5*h/w);g.scale(W/w,W/w);
    g.lineCap=g.lineJoin='round';
    const opacity=g.globalAlpha,hold=1-ease(q,.71,1);
    if(q>.51){
      // Colour seeps from each hinge after the complete web of ribs is in place.
      if(lace.width!==w||lace.height!==h){lace.width=w;lace.height=h}
      const p=id===1?.074:id===4?.172:.5;
      const u=w*p,v=h*(id===3||id===5?.77:.51);
      const size=Math.hypot(max(w-u,u),max(h-v,v));
      const layer=inkLayer;
      layer.save();layer.clearRect(0,0,w,h);layer.drawImage(faces[id],0,0);
      layer.globalCompositeOperation='destination-in';
      const reach=ease(q,.51,.995)*1.5;
      const dye=layer.createRadialGradient(u,v,0,u,v,size*1.6);
      for(const a of [0,.25,.5,.75,1])dye.addColorStop(clamp((reach-.43+a*.43)/1.6),'rgba(255,255,255,'+(1-a)+')');
      layer.fillStyle=dye;layer.fillRect(0,0,w,h);layer.restore();
      g.globalAlpha=opacity*ease(q,.51,.78);g.drawImage(lace,0,0);
    }
    // Flights of short chased lines follow the long ribs and scrolls.
    for(let tier=0;tier<3;tier++){
      const start=.148+tier*.126;
      if(q<=start)continue;
      g.beginPath();let j=0;
      for(const path of paths){
        if(path[0]!==tier)continue;
        const f=clamp((q-start-.228*path[1]/100-(j++*.618%1)*.124)/(.173-tier*.026));
        if(!f)continue;
        g.moveTo(path[2],path[3]);
        const count=(path.length-4)*.5*f;
        for(let u=0;u<count;u++){
          const k=2+u*2,r=min(1,count-u);
          g.lineTo(mix(path[k],path[k+2],r),mix(path[k+1],path[k+3],r))
        }
      }
      g.globalAlpha=opacity*hold*(tier===0?.94:.81);
      g.lineWidth=tier===0?1.91:1.46;g.strokeStyle=tier===1?colors[id]:tier===2?'#cc945d':'#fada9a';g.stroke();
    }
    const anchors=nibs[id];
    g.globalAlpha=opacity*hold;
    for(let k=0;k<anchors.length;k++){
      const path=anchors[k],n=(path.length-2)/6;
      const f=ease(q,k*.041,k*.041+.27+n*.049);
      if(!f)continue;
      const line=[];
      for(let j=0;j<n&&j<f*n;j++){
        const a=6*j,part=min(1,f*n-j);
        for(let h=0;h<=38;h++){
          const v=part*h/38,e=1-v;
          const coord=s=>(e**3*path[a+s]+3*v*e*e*path[a+s+2]+3*v*v*e*path[a+s+4]+v**3*path[a+s+6])/z;
          line.push([coord(0)-(id===6?0:l),coord(1)-(id===6?0:b)])
        }
      }
      stroke(g,line,k<4?3.1:2,k%2?'#ffdfa0':'#f5c77a');
      if(f<1){
        const end=line.at(-1);
        shine(g,...end,26,.86);bead(g,...end,3.4,'#fff2c8')
      }
    }
    g.restore()
  }
function glass(g,p,size,t,ring,tilt=0,slosh=0){
    if(!(size>0))return;
    g.save();g.translate(p.x,p.y);g.rotate(tilt);g.scale(size/92,size/92);
    g.lineCap=g.lineJoin='round';
    const gold='#d6a963',pale='#f8dca0',shade='#805035',deep='#1c0d11';
    const brass=g.createLinearGradient(-18,0,19,0);
    ['#8b5630','#e3b268','#ffe1a3','#a5723b','#d1a064','#7d4a2a'].forEach((v,i)=>brass.addColorStop(i/5,v));
    const draw=(shape,ink,w,fill)=>{
      if(fill){g.fillStyle=fill;g.fill(shape)}
      if(ink){g.strokeStyle=ink;g.lineWidth=w;g.stroke(shape)}
    };
    const path=(d,ink,w,fill)=>draw(new Path2D(d),ink,w,fill);
    const oval=(x,y,a,b,ink,w,fill)=>{
      const shape=new Path2D();shape.ellipse(x,y,a,b,0,0,tau);draw(shape,ink,w,fill)
    };
    // Double-lipped foot, chasing, and a fluted stem held by two collars.
    oval(0,.55,21,4.75,shade,.83,'#1a0d0d');
    oval(0,-.66,21,4.62,brass,.84,'#30191b');
    oval(0,-.91,18.85,3.55,gold,.36);
    oval(0,-1.22,14,2.67,shade,.62);
    for(let j=0;j<26;j++){
      const a=tau*j/26;
      stroke(g,[[11*cos(a),-1.2+1.86*sin(a)],[17.75*cos(a),-1+3.17*sin(a)]],.33,'#bf904e9c');
    }
    path('M-11 -2 Q-2.1 -4 -1.7 -10 L-1.32 -32 Q-1.25 -39 -4.4 -42 L4.4 -42 Q1.25 -39 1.32 -32 L1.7 -10 Q2.1 -4 11 -2 Q0 1.8 -11 -2Z',gold,.66,'#704326');
    path('M-.56 -36 L-.63 -11 Q-.88 -4 -6.1 -2.3',pale,.63);
    for(const [y,w] of [[-9,3.1],[-7.42,3.54],[-36.7,2.68],[-39.5,3.92],[-41.5,4.2]]){
      oval(0,y,w,1.05,pale,.42,brass)
    }
    path('M0 -20 Q-4.65 -25 0 -30 Q4.65 -25 0 -20Z',gold,.5,'#511421');
    path('M-.1 -28 Q-1.1 -26 -.3 -24',pale,.38);
    const bowl=new Path2D('M-39 -77 C-37.8 -58 -22.5 -51 -9.7 -47 Q-4 -45.4 -3.7 -41.9 Q0 -40.3 3.7 -41.9 Q4 -45.4 9.7 -47 C22.5 -51 37.8 -58 39 -77 C39 -90.333 -39 -90.333 -39 -77Z');
    const tint=g.createLinearGradient(-39,0,39,0);
    for(const [p,c] of [[0,'#a9794596'],[.09,'#482a1b8a'],[.19,'#1b0e0cdb'],[.32,'#66412782'],[.39,'#27150fba'],[.75,'#1a0d0ddb'],[.93,'#91644582'],[1,'#472817cf']])tint.addColorStop(p,c);
    draw(bowl,null,0,tint);
    // Inverse rotation at the liquid's centre keeps gravity vertical even
    // when the glass inclines towards the other rim.
    g.save();g.clip(bowl);
    g.translate(0,-63.35);g.rotate(-tilt);
    const wave=x=>slosh*(2.9*sin(x*.078+.52)+1.17*sin(x*.197+t*4))+.12*sin(t*2+x*.16);
    const wine=g.createLinearGradient(0,-7,0,21);
    wine.addColorStop(0,'#892923');wine.addColorStop(.52,'#60101a');wine.addColorStop(1,'#21070a');
    const surface=new Path2D();
    for(let j=0;j<=68;j++){
      const x=35.4*cos(tau*j/68);
      surface.lineTo(x,6.15*sin(tau*j/68)+wave(x))
    }
    const body=new Path2D();body.moveTo(-48,40);
    for(let j=-48;j<=48;j+=2)body.lineTo(j,wave(j));
    body.lineTo(48,40);body.closePath();
    draw(body,null,0,wine);
    draw(surface,'#d1765b',.4,'#4b0d12');
    g.save();g.clip(surface);
    for(let n=0;n<6;n++){
      const a=33.7-2.9*n,b=5.33-.44*n;
      const pts=[];
      for(let j=0;j<=32;j++){
        const f=.16+j*.084,x=cos(f)*a;
        pts.push([x,wave(x)+sin(f)*b])
      }
      stroke(g,pts,.29,n%2?'#d3575652':'#ed978267')
    }
    if(abs(slosh)>.02){
      g.globalAlpha*=min(1,abs(slosh)*1.7);
      oval(slosh*8,-.35,11+abs(slosh)*10,2.1,'#edb594',.4);
      oval(slosh*8,-.35,7+abs(slosh)*7,1.32,'#d17b67',.35);
    }
    g.restore();g.restore();
    // Wheel-cut flutes taper into garnet facets under the rim.
    if(size>92){
      g.save();g.clip(bowl);
      for(const d of [-1,1]){
        g.save();g.scale(d,1);
        for(let k=0;k<14;k++){
          const a=(k+.48)/14,xx=38.2*sin(a*1.55);
          const top=-76+9.25*cos(a*1.55);
          const dark=k%2?'#ddaa6d40':'#4b231753';
          const dx=xx*.76;
          path('M'+xx+' '+top+' Q'+(xx*.93)+' -55 '+dx+' -47',dark,.32);
          if(k%3===1)path('M'+xx+' '+top+' q1.6 3 -.9 6 q-2.25 -2.2 .9 -6Z',gold,.25,'#773a2766');
        }
        for(let k=0;k<5;k++){
          const z=1.42*k;
          path('M'+(30-z)+' -72 Q'+(29-z)+' -63 '+(19-z)+' -54','#ffdda969',.29);
        }
        path('M34 -78 Q31 -62 19 -55 M36 -73 Q33 -60 22 -54',pale,.37);
        g.restore()
      }
      g.restore();
      for(const d of [-1,1]){
        g.save();g.scale(d,1);
        path('M1 -33 Q4 -32 4 -27 C4 -23 9 -23 7 -26 Q6 -27 6 -25 M2 -12 C6 -15 7 -19 2 -24 M1.6 -16 Q4.4 -19 4.3 -23',brass,.38);
        path('M0 -35 Q5 -33 0 -30 Q-5 -33 0 -35Z',gold,.34,'#562019');
        g.restore()
      }
    }
    // The central fan repeats the arched window, with two engraved leaves.
    draw(bowl,brass,.87);
    path('M-10 -47.9 C-9 -62.5 9 -62.5 10 -47.9 Q0 -43.7 -10 -47.9Z',gold,.48,'#2b111885');
    for(let j=-4;j<=4;j++){
      const a=j*PI/10;
      stroke(g,[[0,-46.7],[9.5*sin(a),-47.4-11*cos(a)]],.34,'#eebd77');
    }
    for(const side of [-1,1]){
      g.save();g.scale(side,1);
      path('M3 -43 Q11 -48.7 21 -52.8 Q32 -57.5 36.5 -71 M16 -52 Q26 -56 32 -64',brass,.54);
      path('M11 -49 Q16 -59 14 -61 Q19 -60 20.5 -62 Q24 -60 26 -62 Q24 -54 11 -49Z',gold,.42,'#642d2b');
      for(let j=0;j<6;j++){
        path('M11 -49 Q'+(18+j*.45)+' -55 '+(14.5+j*2.12)+' -61',pale,.3);
      }
      path('M29 -60 Q34 -71 32.7 -75 M29 -67 L30.5 -73 M9 -49 Q15 -52 15 -55',pale,.44);
      for(let j=0;j<7;j++)bead(g,6.1+j*3.8,-46.8-j*1.29-.105*j*j,.49,gold);
      g.restore()
    }
    bead(g,0,-47.4,1.5,gold);bead(g,-.3,-47.74,.59,pale);
    oval(0,-77,39,10,brass,.84);
    oval(0,-77,37.64,9.13,'#e5c694ac',.38);
    path('M-38.71 -74.8 C-37 -62 37 -62 38.71 -74.8',gold,.48);
    path('M-34 -72.13 Q-26 -68.15 -7 -67.42 M17 -85.98 Q28 -84.8 33 -82.5',pale,.68);
    const side=tilt<0?-1:1;
    shine(g,side*38,-76.8,4+ring*6,.13+ring*.56);
    if(ring>.001){
      g.globalAlpha*=ring;bead(g,side*38.9,-77,.95,'#fff1c1');
      stroke(g,[[side*35,-77],[side*42,-77]],.37,pale)
    }
    g.restore();
  }
  function loom(w,h,P,j,age,p){
    const a=Math.floor(j/2),dir=j%2?1:-1,u=min(h,w/1.54);
    const lift=1-ease(age,3.62,4.83);
    const x=mix(p.x,w*.5+u*dir*[.346,.509,.211][a]+P.orbit*u*(.28-a*.27),lift);
    const y=mix(p.y,h*.5+u*([-.074,.116,.272][a]+P.overlook*[-.77,-.545,-.218][a]),lift)-u*.021*sin(PI*ease(age,0,4.83));
    return [x,y,lift]
  }
  // Both coupes glide inward before rising. Their feet and rims stay
  // within the empty space framed by the three pairs of seated masks.
  const coupeHeight=.246,contactTilt=.198;
  function rimOffset(size,tilt){
    const a=abs(sin(tilt)),b=cos(tilt);
    const rim=Math.hypot(39*b,10*a);
    return {dx:size/92*(rim+77*a),dy:size/92*((39**2-10**2)*a*b/rim-77*b)}
  }
  function toastPose(w,h,P,t,dir){
    const u=min(h,w/1.54),cx=w*.5;
    const {contact,raise,seated}=cue;
    const p=P(...xyz(dir*1.5*step,.493,0));
    const age=max(0,t-contact),after=sin(age*17)*Math.exp(-5.3*age);
    const travel=ease(t,raise+(dir+1)*.027,contact-.04)*(1-ease(t,contact+.2+(dir+1)*.024,seated-.03));
    const lift=ease(travel,.34,1);
    const impact=ease(t,contact-.42,contact)*(1-ease(t,contact+.045,contact+.56));
    const size=mix(p.k*.116,u*coupeHeight,lift);
    const tilt=-dir*(.041*lift+(contactTilt-.041)*impact-.026*after);
    const reach=rimOffset(coupeHeight*u,contactTilt);
    const gap=u*(.030*(1-impact)+.018*abs(after));
    const inner=cx+dir*(reach.dx+gap);
    const x=mix(p.x,inner,ease(travel,0,.60));
    const y=mix(p.y,h*.5+u*(.092+.008*after),lift)-u*.012*sin(PI*lift);
    const visibility=ease(t,raise,raise+.23)*(1-ease(t,seated-.37,seated));
    return {x,y,size,tilt,p,lift,impact,after,visibility};
  }
  function toast(g,w,h,P,t){
    const u=min(h,w/1.54),cx=w*.5;
    const {contact,raise}=cue,age=max(0,t-contact);
    const ring=Math.exp(-(((t-contact)/.069)**2));
    for(const dir of [-1,1]){
      const {x,y,size,tilt,p,lift,impact,after,visibility}=toastPose(w,h,P,t,dir);
      if(visibility<=0)continue;
      g.save();g.globalAlpha=visibility*(.47+.53*lift);
      if(lift>.01){
        shine(g,x,y-size*.57,size*.76,.83*lift,'10,3,7');
        const path=[[p.x,p.y],[p.x-dir*u*.049,p.y-u*.086],[x+dir*u*.027,y+u*.064],[x,y]];
        sewing(g,path,u,t,ease(t,raise,contact-.18),ease(t,contact-.27,contact+.29),lift*.5,.57);
        g.save();g.translate(x,y+7);g.scale(1,.135);
        shine(g,0,0,size*.45,.31*lift);g.restore()
      }
      glass(g,{x,y},size,t,ring,tilt,after*1.54+.19*lift*sin((t-raise)*4.72));
      if(impact>0){
        const rim=rimOffset(size,tilt);
        shine(g,x-dir*rim.dx,y+rim.dy,size*.096,impact*.35);
      }
      g.restore()
    }
    if(age<=0||age>=.99)return;
    // The droplets leave the true point of contact on the tilted lip.
    const y0=h*.5+u*.092+rimOffset(u*coupeHeight,contactTilt).dy;
    const glint=1-ease(age,.015,.30);
    shine(g,cx,y0,.055*u,glint*.86);
    for(const d of [-1,1]){
      sewing(g,[[cx,y0],[cx+d*u*.045,y0-u*.042],[cx+d*u*.124,y0-u*.069],[cx+d*u*.177,y0-u*.038]],u,t,
        ease(age,0,.43),ease(age,.21,.88),.73,.44);
    }
    for(let i=-3;i<=3;i++){
      const n=abs(i),a=seed(22+i);
      const f=clamp(age/(i?.51+a*.32:.95));
      if(f>=1)continue;
      const x=cx+i*u*(.031+a*.024)*f;
      const y=y0-u*(i?(.35-.047*n)*sin(PI*f)*.44:.104*ease(f,0,.38)+.132*ease(f,.6,1))+.033*u*f*Number(i!==0);
      const r=u*(i?.002+.002*a:.0062);
      g.globalAlpha=ease(f,0,.12)*(1-ease(f,.57,1));
      g.beginPath();g.ellipse(x,y,r*.84,r*(1+.55*f),.21*i,0,tau);
      g.fillStyle=i%2?'#ecd094':'#891d1b';g.fill();
      g.strokeStyle='#f4ce85';g.lineWidth=.7;g.stroke();
      bead(g,x-r*.24,y-r*.43,r*.26,'#fff6d9');
    }
    g.restore();
  }
  // All seventeen vanes stay hinged to the crown. When the lens retreats,
  // the outgoing threads pick up the eye of a feather at its true position.
  function vane(i,t){
    const k=i/8,raised=ease(t,cue.spread+.19*k,cue.spread+1.51+.19*k);
    const fan=fanOpening(t,k);
    const fold=ease(t,cue.release+.17*k,cue.release+1.24+.32*k);
    const angle=k*(.086+1.20*fan+.031*sin(PI*fan)+.21*fold);
    const height=plumeLength(i)/690*(.195+.805*raised)*(1-.29*fold);
    return {angle,height,width:.15+.85*fan,alpha:ease(raised,.03,.47)*(1-fold)}
  }
  function plumeLength(i){return 667-83*(i/8)**2+(i%2===0?24:-5)}
  function plumeInk(g){
    const ink=g.createLinearGradient(0,-302,0,-682);
    for(const [p,c] of [[0,'#341519'],[.38,'#b98348'],[.67,'#e2bb7e'],[.85,'#855327'],[1,'#f9d9a1']])ink.addColorStop(p,c);
    return ink
  }
  function plume(g,i,ember,ink){
        const shape=(path,c,width,fill)=>{
          const a=new Path2D(path);
          if(fill){g.fillStyle=fill;g.fill(a)}
          if(c){g.strokeStyle=c;g.lineWidth=width;g.stroke(a)}
        };
        shape('M0 -142 C-6 -416 -81 -499 -39 -616 Q-28 -647 0 -689 Q28 -647 39 -616 C81 -499 6 -416 0 -142Z',ink,1.81,i%2?'#100908e6':'#270809f2');
        shape('M0 -218 Q-2 -411 0 -554 M-6 -270 Q-10 -513 -32 -551 M6 -270 Q10 -513 32 -551',ink,1.81);
        for(const side of [-1,1]){
          g.save();g.scale(side,1);
          for(let j=0;j<19;j++){
            const f=j/18;
            const ex=17+32*sin(PI*f*.97),ey=-452-f*186;
            const sy=-318-208*f;
            g.beginPath();g.moveTo(0,sy);g.bezierCurveTo(3,sy-37,ex+5,ey+28,ex,ey);
            g.strokeStyle=j%5?'#c49156ab':'#ebc38d';
            g.lineWidth=j%5?1.01:1.66;g.stroke()
          }
          g.restore()
        }
        shape('M0 -511 C-13 -548 -72 -565 0 -665 C72 -565 13 -548 0 -511Z',ink,2.35,'#220b0a');
        shape('M0 -531 C-9 -553 -54 -582 0 -647 C54 -582 9 -553 0 -531Z','#d1a566',1.29,i%2?'#301310':'#591412');
        shape('M0 -554 Q-35 -586 0 -627 Q35 -586 0 -554Z','#e9bc78',1.67,'#0d0707');
        shape('M0 -564 Q-19 -593 0 -613 Q19 -593 0 -564Z','#9a683e',1.34,'#86331c');
        shape('M-4 -584 L0 -604 L3 -582 L0 -573Z',null,0,'#f9d79a');
        bead(g,0,-687,4.4,'#efcc91');bead(g,0,-527,3.6,'#fccb83');
        shine(g,0,-590,53,ember*.94);

  }
  function plumeScreen(g,head,t){
    if(t>=cue.release+1.58)return;
    g.save();g.translate(head.x,head.y-head.width*.032);
    g.scale(head.width/1000,head.width/1000);
    g.lineJoin=g.lineCap='round';
    for(let i=8;i>=0;i--){
      if(i===2||i===5||i===8)continue; // the six guest feathers are already worn
      const k=i/8,feather=vane(i,t);
      if(feather.alpha<.001)continue;
      const ember=ease(t,cue.spread+.51+.65*k,cue.spread+.94+.65*k)
        *(1-ease(t,cue.spread+1.62+.42*k,cue.spread+2.21+.56*k));
      for(const d of i?[1,-1]:[1]){
        g.save();g.rotate(d*feather.angle);
        g.scale(feather.width,feather.height);
        g.globalAlpha=feather.alpha*.96;
        plume(g,i,ember,plumeInk(g));g.restore();
      }
    }
    g.restore()
  }
// Antique fanlight. The outer rail is sewn from the keystone to each
// springing point; every leaf is hinged on the corresponding inner rib.
function collectorArch(g,x,y,width,open,t){
  if(!(width>0&&open>0))return;
  const a=ease(open,0,.95),span=PI*.5;
  g.save();g.translate(x,y);g.scale(width/1000,width/1000);
  g.lineJoin='round';g.lineCap='round';
  const nested=ease(t,cue.spread+.23,cue.spread+1.48);
  g.scale(1-.158*nested,1-.158*nested);
  g.globalAlpha*=(.83-.155*nested)*ease(open,0,.18);
  const warm='#bb894d',fine='#e2ba76',shade='#825733';
  const gold=g.createLinearGradient(-470,-60,420,-460);
  [[0,'#7a5233'],[.18,'#e2bc83'],[.32,'#89663f'],[.48,'#d0a865'],[.60,'#f3d697'],[.74,'#92633b'],[.93,'#cea060'],[1,'#6f4c34']].forEach(([z,s])=>gold.addColorStop(z,s));
  function draw(d,w,col,fill){
    const path=new Path2D(d);
    if(fill){g.fillStyle=fill;g.fill(path)}
    g.lineWidth=w;g.strokeStyle=col;g.stroke(path);
  }
  function ruby(px,py,s,phase){
    g.save();g.translate(px,py);g.scale(s,s);g.rotate(.033*sin(t*2.6+phase));
    draw('M0 0 C-2 13 -15 21 -14 30 Q-13 40 0 47 Q13 40 14 30 C15 21 2 13 0 0Z',1.8,fine,'#330917');
    draw('M0 7 L10 29 L0 40 L-8 29 Z M0 7 L-1 31 L10 29',1,'#ba624a','#721630');
    draw('M-7 24 L-4 19 M-9 31 L-4 36',1.8,'#ffe3ac');
    bead(g,0,50,1.9,fine);g.restore();
  }
  function leaf(progress,k){
    g.save();g.scale(.65+.35*progress,progress);
    draw('M0 0 Q-2 -40 -32 -73 Q-52 -93 -54 -116 Q-35 -137 -14 -130 L-8 -125 L-5 -132 L1 -119 L8 -137 Q31 -144 54 -119 Q43 -85 27 -74 Q4 -43 0 0',1.65,gold,'#5b321719');
    for(let n=-6;n<=6;n++){
      const ex=n*8.3,ey=-132+12*(n/6)**2+(!n?16:0);
      g.beginPath();g.moveTo(0,-2);
      g.bezierCurveTo(ex*.05,-57,ex*.91,-83,ex,ey+4);
      g.lineWidth=n%3===0?1.48:.83;g.strokeStyle=n%3===0?gold:'#bd8a4db3';g.stroke();
    }
    draw('M-49 -116 Q-34 -130 -15 -126 M10 -132 Q32 -137 48 -120',1.1,fine);
    bead(g,0,-6,2.5,warm);g.restore();
  }
  g.translate(0,-49);
  // A single clasp above the mask crest.
  g.save();g.translate(0,-216);g.scale(1,ease(open,0,.36));
  draw('M0 23 L0 -177 M0 -126 Q-26 -168 0 -199 Q26 -168 0 -126 M0 -190 C-7 -226 -51 -237 0 -319 C51 -237 7 -226 0 -190 Z',1.8,gold);
  draw('M0 -214 Q-28 -254 0 -302 Q28 -254 0 -214Z',1.15,fine,'#4a1b2044');
  ruby(0,-288,.99,0);bead(g,0,-327,3.6,fine);g.restore();
  for(const side of [-1,1]){
    g.save();g.scale(side,1);
    for(const [r,l,col,delay] of [[410,1,shade,.10],[426,2.4,gold,0],[432,.94,fine,.025],[452,1.9,gold,.06],[461,.95,warm,.095]]){
      const end=ease(open,delay,.9+delay)*span;
      g.beginPath();g.arc(0,0,r,-span,-span+end);g.strokeStyle=col;g.lineWidth=l;g.stroke();
    }
    for(let i=0;i<6;i++){
      const ph=span*(i+.5)/6;
      const ready=ease(open,.08+i*.099,.45+i*.099);
      if(ready<=0)continue;
      g.save();g.globalAlpha*=ready;g.rotate(ph*(.63+.37*ready));
      draw('M0 -163 Q-12 -214 0 -266 Q12 -214 0 -163 M0 -194 L0 -270',1.25,gold);
      g.save();g.translate(0,-264);g.rotate((1-ready)*.29);leaf(ready,i);g.restore();
      g.rotate(span/12);
      draw('M0 -178 Q-5 -321 0 -427 M0 -362 C29 -433 62 -381 33 -379 Q19 -380 28 -396 M0 -362 C-29 -433 -62 -381 -33 -379 Q-19 -380 -28 -396',1.35,gold);
      draw('M0 -420 Q-14 -440 0 -458 Q14 -440 0 -420',1.45,fine,'#391219');
      bead(g,0,-440,3.2,'#ddab6a');g.restore();
    }
    for(let j=1;j<48;j++){
      const ph=span*j/48;if(ph>a*span||j%8===0)continue;
      bead(g,442*sin(ph),-442*cos(ph),j%4===0?3.4:1.68,j%4===0?fine:warm);
    }
    const drop=ease(open,.58,1);
    if(drop>0){
      g.save();g.globalAlpha*=drop;
      draw('M372 -259 C425 -178 492 -278 515 -188 Q479 -233 446 -197 Q478 -204 490 -184 Q492 -159 474 -170',1.67,gold);
      for(const [xx,yy,len] of [[514,-188,108],[473,-169,51]]){
        const f=len*drop;
        stroke(g,[[xx,yy],[xx,yy+f]],1.1,warm);
        for(let j=9;j<f;j+=9)bead(g,xx,yy+j,1.6,fine);
        ruby(xx,yy+f,.83*drop,side*xx);
      }
      g.restore();
    }
    const v=span*a,phase=.5+.5*sin(t*.97+side);
    const angle=v*(1-.85*ease(open,.85,1)*phase);
    const px=432*sin(angle),py=-432*cos(angle);
    shine(g,px,py,23,.34);bead(g,px,py,1.9,'#fff0be');
    g.restore();
  }
  g.restore();
}
  // The six engravings and the feather eyes share the same silk paths.
  function silkenPath(p,q,c,d,scale){
    const path=[];
    for(let i=0;i<=80;i++){
      const a=i/80,b=1-a;
      const dx=(c.x-p.x)*b*b+2*(d.x-c.x)*a*b+(q.x-d.x)*a*a;
      const dy=(c.y-p.y)*b*b+2*(d.y-c.y)*a*b+(q.y-d.y)*a*a;
      const n=scale/max(.0001,Math.hypot(dx,dy));
      const x=p.x*b**3+3*c.x*a*b*b+3*d.x*a*a*b+q.x*a**3;
      const y=p.y*b**3+3*c.y*a*b*b+3*d.y*a*a*b+q.y*a**3;
      path.push([x,y,-dy*n,dx*n]);
    }
    return path;
  }
  function travel(path,s,offset){
    const a=clamp(s)*80,i=min(79,Math.floor(a)),p=path[i],q=path[i+1];
    return [mix(p[0],q[0],a-i)+p[2]*offset,mix(p[1],q[1],a-i)+p[3]*offset]
  }
  function seatEnamel(g,id,p,rotation,amount,light){
    const face=faces[id],w=p.k*.359,h=w*face.height/face.width;
    g.save();g.translate(p.x,p.y);
    g.globalAlpha=amount*light;
    g.save();g.translate(0,w*.221);g.scale(1,.16);
    shine(g,0,0,w*.74,.79,'0,0,0');
    g.scale(1,-.27/.16);g.globalCompositeOperation='screen';g.globalAlpha*=.12;
    g.drawImage(face,-w*.5,-h*.26,w,h);g.restore();
    shine(g,0,0,w*.85,.62,'6,2,5');shine(g,0,0,w*.74,.069);
    g.rotate(rotation);g.drawImage(face,-w*.5,-h*.5,w,h);g.restore();
  }
  function returnToSeat(g,id,n,head,t,u,p,rotation){
    const row=Math.floor(n/2),side=n%2?1:-1,dir=side*u;
    const age=t-cue.release-.102*row-(side>0?.103:0);
    const enamel=ease(age,1.17,2.07);
    if(age<=0||age>=2.16)return enamel;
    const [x,y]=crownRib(head,side,row,t)(448/547);
    const q={x,y};
    const c={x:p.x+dir*[.116,.213,-.18][row],y:p.y-u*[.148,.084,.142][row]};
    const d={x:q.x+dir*[.109,.244,.31][row],y:q.y+u*[-.185,-.149,.069][row]};
    const path=silkenPath(p,q,c,d,u);
    const veil=ease(age,.76,1.79);
    const glow=ease(age,.94,1.57)*(1-ease(age,1.53,2.09));
    g.save();g.lineCap=g.lineJoin='round';
    g.globalCompositeOperation='screen';
    // The chased lines turn into barbs on the same curved central thread.
    if(glow>0){
      const face=faces[id],w=face.width,h=face.height,r=p.k*.359;
      const paths=goldChasing[id],cr=cos(rotation),sn=sin(rotation);
      for(let rank=0;rank<3;rank++){
        g.beginPath();
        for(let j=rank;j<paths.length;j+=3){
          const line=paths[j],v=seed(j*11+id);
          const start=.29*(1-clamp(.5-side*(line[2]/w-.5)))+.16*v;
          const bend=ease(1-veil,start,.76+.24*v);
          for(let z=2;z<line.length;z+=2){
            const x=line[z]/w-.5,y=(line[z+1]-h*.5)/w;
            const a=.5-side*x;
            const length=(1-veil)*(.022+.53*a+.22*v);
            const curl=sin(PI*length)*(.093*y+.009*sin(j*2.57+age*7));
            const [fx,fy]=travel(path,length,curl);
            const dx=mix(p.x+r*(x*cr-y*sn),fx,bend);
            const dy=mix(p.y+r*(y*cr+x*sn),fy,bend);
            if(z===2)g.moveTo(dx,dy);else g.lineTo(dx,dy)
          }
        }
        g.globalAlpha=glow*(rank?.46:.75);
        g.strokeStyle=rank===1?colors[id]:rank?'#ce8657':'#ffdaa0';
        g.lineWidth=u*(rank?.00083:.00121);g.stroke();
      }
    }
    const flow=ease(age,.015,1.226);
    const fade=ease(age,.72,1.91);
    const start=1-flow,stop=1-fade;
    const weight=ease(flow,0,.19)*(1-ease(fade,.7,1));
    if(weight>0&&stop>start){
      const wire=g.createLinearGradient(p.x,p.y,q.x,q.y);
      for(const [s,color] of [[0,colors[id]],[.25,'#d38c58'],[.51,'#ffe4b3'],[.72,'#ae5c38'],[1,'#efc288']])wire.addColorStop(s,color);
      for(let j=-6;j<=6;j++){
        const v=j/6,k=abs(v),lo=start+(stop-start)*(.11*k+.039*sin(j*2+age*4));
        const hi=stop-(stop-start)*(.19*k+.032*cos(j*5-age*6));
        g.beginPath();
        for(let m=0;m<=48;m++){
          const a=m/48,z=mix(lo,hi,a);
          const bell=sin(PI*a)**.65*sin(PI*z)**.62;
          const curl=.044*v*cos(PI*1.13*a+2.76*z-3*age+.63*row+side*.42)+.009*sin(PI*a+v);
          const xy=travel(path,z,bell*curl);
          if(!m)g.moveTo(...xy);else g.lineTo(...xy)
        }
        g.strokeStyle=j%4?wire:colors[id];
        g.globalAlpha=weight*(j===0?.94:.61-.34*k);
        g.lineWidth=u*(j===0?.00152:.001);
        g.stroke();
      }
      for(let j=0;j<9;j++){
        const a=(age*.87+seed(j+id*87))%1;
        const z=mix(start,stop,1-a);
        const xy=travel(path,z,.032*sin(PI*z)*sin(j*79+5*a));
        g.globalAlpha=weight*sin(PI*a)*.86;
        bead(g,...xy,u*(.00065+.00088*seed(j+7)),'#ffe2ad')
      }
      // A highlight travels an individual thread from the tip towards
      // the stitched edge. Its length tapers as the masks take colour.
      const light=1-ease(age,.18,1.57);
      const pulse=sin(PI*light);
      if(pulse>0){
        const at=travel(path,light,.002);
        shine(g,...at,u*.028,.65*pulse);
        bead(g,...at,1.14,'#ffe6b7');
      }
      const lead=travel(path,start,0);
      g.globalAlpha=weight;
      shine(g,...lead,u*.018,.73);
      bead(g,...lead,u*.00166,'#ffe6b8');
    }
    g.restore();return enamel;
  }
  // Each iris starts at the actual pair of apertures in the engraving.
  // Coordinates are relative to that mask's crop, clockwise from the left.
  const apertures=[
    [[0.21,0.533,0.24,0.518,0.316,0.485,0.393,0.536,0.423,0.607,0.393,0.63,0.316,0.645,0.24,0.583],[0.584,0.612,0.616,0.533,0.692,0.485,0.768,0.518,0.8,0.533,0.768,0.583,0.692,0.645,0.616,0.63]],
    [[0.161,0.593,0.196,0.566,0.281,0.525,0.367,0.604,0.401,0.659,0.367,0.648,0.281,0.676,0.196,0.637],[0.506,0.639,0.536,0.569,0.611,0.516,0.686,0.547,0.716,0.571,0.686,0.615,0.611,0.676,0.536,0.651]],
    [[0.142,0.521,0.18,0.51,0.273,0.474,0.366,0.531,0.404,0.61,0.366,0.613,0.273,0.637,0.18,0.572],[0.615,0.606,0.653,0.534,0.746,0.474,0.838,0.508,0.876,0.521,0.838,0.572,0.746,0.637,0.653,0.613]],
    [[0.177,0.603,0.21,0.581,0.292,0.538,0.374,0.591,0.408,0.687,0.374,0.692,0.292,0.712,0.21,0.655],[0.567,0.691,0.6,0.593,0.682,0.541,0.764,0.583,0.798,0.603,0.764,0.66,0.682,0.717,0.6,0.695]],
    [[0.227,0.579,0.261,0.566,0.345,0.537,0.428,0.585,0.462,0.675,0.428,0.664,0.345,0.675,0.261,0.633],[0.597,0.676,0.631,0.59,0.713,0.537,0.794,0.561,0.828,0.568,0.794,0.624,0.713,0.672,0.631,0.666]],
    [[0.171,0.637,0.21,0.64,0.305,0.592,0.401,0.666,0.44,0.809,0.401,0.791,0.305,0.814,0.21,0.73],[0.512,0.804,0.551,0.659,0.646,0.592,0.74,0.64,0.779,0.643,0.74,0.73,0.646,0.814,0.551,0.791]]
  ];
  const enamelTones=[
    ['#69344a','#dd9c9c','#fff1d1'], ['#343039','#999aa8','#f3ede5'],
    ['#7d3012','#da812c','#ffe2a3'], ['#802f41','#db8586','#fee6cb'],
    ['#4b5135','#a8b483','#e9edb7'], ['#740e17','#c33d2e','#ffb280']
  ];
  // The first fan uses a single pointed nib from 142 to 689 on the plate.
  // Index the brow and the metal ribs on that same outline as they fold.
  const die=(...curves)=>curves.map(row=>row.map((v,j)=>j%2?(v-142)/547:v*.0025));
  const dies=[
    die([0,142,6,416,81,499,39,616],[39,616,31.67,636.67,18.67,661,0,689]),
    die([0,318,3,400,31,479,33,542],[33,542,14,500,7,387,0,318]),
    die([0,280,4,390,21,460,25,517],[25,517,9,453,3,400,0,280]),
    die([0,220,1,330,11,411,13,488],[13,488,3,405,1,337,0,220])
  ];
  // The broad metal plates are hinged into the face before they turn.
  // They stay closed throughout the movement so no loose fringe appears.
  const brows=[
    [[0,.16,.18,.151,.43,.23,.453,-.043],[.453,-.043,.416,-.289,.111,-.144,0,-.165]],
    [[.01,.052,.155,.158,.42,.128,.454,-.093],[.454,-.093,.383,.082,.137,.097,.01,.052]],
    [[.009,.095,.116,.138,.382,.201,.421,.054],[.421,.054,.376,.252,.112,.171,.009,.095]],
    [[.004,.158,.08,.153,.263,.254,.365,.159],[.365,.159,.251,.306,.114,.196,.004,.158]]
  ];
  function press(curves,f,sign){
    const p=f*curves.length,i=min(curves.length-1,Math.floor(p)),t=p-i,s=1-t,b=curves[i];
    const at=j=>s**3*b[j]+3*t*s*s*b[j+2]+3*t*t*s*b[j+4]+t**3*b[j+6];
    return [sign*at(0),at(1)];
  }
  // The chased lines from each side of a mask wrap around the nearest
  // die. Every endpoint is on a closed rim when the gold comes to rest.
  const quillMaps=[];
  function chaseEnamel(id){
    if(quillMaps[id])return quillMaps[id];
    const w=faces[id].width,h=faces[id].height;
    return quillMaps[id]=goldChasing[id].filter((line,j)=>line[0]<2&&j%3===0).map((line,j)=>{
      const dots=[];
      for(let k=2;k<line.length;k+=2)dots.push([line[k]/w-.5,(line[k+1]-h*.5)/w]);
      if(abs(dots[0][0])>abs(dots.at(-1)[0]))dots.reverse();
      const [x,y]=dots[0],sign=x<0?-1:1;
      const fraction=clamp((.5-y*w/h)*.87+.105*seed(j*11));
      const band=min(3,Math.floor((1-fraction)*4));
      const start=clamp(fraction*4+band-3),extent=(line[0]===0?.244:.123);
      const samples=dots.map(([a,b],k)=>{
        const f=start*(1-extent)+extent*k/(dots.length-1);
        const [dx,z]=press(dies[band],f,sign);
        return [a,b,dx,z];
      });
      return {samples,rank:line[0],delay:.054*band+.087*seed(2.41*j+id)}
    })
  }
  // The same six feather eyes are visible from the instant the masks
  // close until the strands return to their seats. Their hinges stay on
  // the upper rail while the fan opens and throughout the full portrait.
  const crownOrder=[0,2,1];
  function crownRib(head,side,row,t){
    const tier=crownOrder[row],i=2+3*tier,k=i/8;
    const open=fanOpening(t,k);
    const fold=ease(t,cue.release+.17*k,cue.release+1.24+.32*k);
    const height=plumeLength(i)/690*(1-.29*fold),w=head.width;
    const rootX=[.029,.069,.128][tier],rootY=[-.122,-.092,-.077][tier];
    const endX=[.119,.301,.471][tier],endY=[-.485,-.409,-.287][tier];
    const flex=.007*sin(t*2+row*1.47+side);
    const angle=side*k*(1.286+.21*fold);
    return z=>{
      const mx=rootX+(endX-rootX-flex)*z;
      const my=rootY+(endY-rootY)*z;
      const a=Math.atan2(endX-rootX-flex,rootY-endY);
      const radius=(.142+.547*z)*height;
      const wing=w*mix([.344,.351,.36][tier],.4,open);
      const normal=mix(side*a,angle,open);
      return [head.x+w*mix(mx*side,radius*sin(angle),open),
              head.y+w*mix(my,-.032-radius*cos(angle),open),
              wing*cos(normal),wing*sin(normal)];
    }
  }

  function openingFeather(g,id,n,head,t,u,p,rotation,light){
    const side=n%2?1:-1,row=n>>1;
    const age=t-cue.bell-row*.047-(side>0?.027:0);
    const W=.359*p.k,H=faces[id].height/faces[id].width;
    const pigment=1-ease(age,.154,.654);
    if(pigment>0)seatEnamel(g,id,p,rotation,pigment,light);
    const tier=crownOrder[row],i=2+3*tier,k=i/8;
    const lost=1-ease(t,cue.release+.17*k,cue.release+1.24+.32*k);
    if(age<=0||lost<=0)return;
    const formed=ease(age,.09,1.19),gather=ease(age,1.69,2.96);
    const lean=side*[.225,.34,-.32][row]+.051*sin(3.86*age+1.3*n);
    const tilt=lean*formed;
    const crown=crownRib(head,side,row,t);
    const [qx,qy]=crown(0),q={x:qx,y:qy};
    const c={x:p.x+side*u*[.018,.033,.12][row],y:p.y-u*[.045,.2,.167][row]};
    const d={x:q.x+side*u*[.105,.229,.106][row],y:q.y+u*[-.056,-.182,.07][row]};
    const path=silkenPath(p,q,c,d,u);
    const cr=cos(rotation),sn=sin(rotation);
    const original=(x,y)=>[p.x+W*(x*cr-y*sn),p.y+W*(x*sn+y*cr)];
    const blend=(a,b,f)=>[mix(a[0],b[0],f),mix(a[1],b[1],f)];
    // The setting pivots as a single piece. Both endpoints follow the
    // shot while every ridge retains its pointed, straight centreline.
    function pin(z){
      const f=ease(age,1.57+.048*row+.023*z,2.799+.036*row+.069*z);
      const v=sin(PI*f),offset=side*.014*sin(4.9*f+n*.32+z)*v;
      const [px,py]=travel(path,f,offset);
      const [x1,y1]=crown(z);
      const sweep=W*(1-f)*(1-.067*v);
      return [px+sweep*(z-.38)*tilt+(x1-q.x)*f,py+sweep*(.335-1.097*z)+(y1-q.y)*f]
    }
    const root=pin(0),tip=pin(1),dx=tip[0]-root[0],dy=tip[1]-root[1];
    const [,,wx,wy]=crown(0);
    const width=mix(W*.96,Math.hypot(wx,wy),gather);
    const kx=-dy*width/Math.hypot(dx,dy),ky=dx*width/Math.hypot(dx,dy);
    const quill=(x,z)=>[root[0]+dx*z+kx*x,root[1]+dy*z+ky*x];
    const set=ease(age,.774,1.137);
    if(set<1)foldEngraving(g,id,W,H,age,gather,original,quill,blend,1-set);
    if(set>0){
      const lightAt=cue.crowned+.24+.71*tier+(side>0?.18:0);
      const pulse=sin(PI*ease(age,1.1,1.77))+sin(PI*ease(t,lightAt,lightAt+.88));
      const ember=ease(t,cue.spread+.51+.65*k,cue.spread+.94+.65*k)
          *(1-ease(t,cue.spread+1.62+.42*k,cue.spread+2.21+.56*k));
      g.save();
      g.globalAlpha=.96*set*lost;g.lineCap=g.lineJoin='round';
      g.transform(kx/400,ky/400,-dx/547,-dy/547,root[0]-142*dx/547,root[1]-142*dy/547);
      const fire=.26*(1-ease(t,cue.spread,cue.spread+1.25));
      plume(g,i,max(fire,ember)+.74*pulse,plumeInk(g));
      g.restore()
    }
    reweave(g,t,u,head,n,root,quill);
  }

  function foldEngraving(g,id,W,H,age,gather,original,quill,blend,lost){
    const [shade,dye,silk]=enamelTones[id];
    const formed=ease(age,.09,1.19);
    const arc=(points,close=false)=>{
      g.beginPath();g.moveTo(...points[0]);
      for(let j=1;j<points.length;j++)g.lineTo(...points[j]);
      if(close)g.closePath()
    };
    const outline=(points,fill,ink,size,alpha)=>{
      if(alpha<.001)return;
      arc(points,true);g.globalAlpha=alpha;
      if(fill){g.fillStyle=fill;g.fill()}
      if(ink){g.strokeStyle=ink;g.lineWidth=size;g.stroke()}
    };
    const gold=g.createLinearGradient(...quill(0,.02),...quill(0,1));
    for(const [z,ink] of [[0,'#9a5730'],[.31,'#f4c883'],[.49,'#99592b'],[.73,'#f8cd80'],[.92,'#ba8247'],[1,'#ffe6c4']])gold.addColorStop(z,ink);
    g.save();g.lineCap=g.lineJoin='round';
    // The three curved enamel plates hinge out from the quill. The gold
    // rims are continuous, with negative space between successive plates.
    const solid=ease(age,.13,.59)*lost;
    const lineUnit=W*mix(1,.83,gather);
    const leaf=g.createLinearGradient(...quill(0,.09),...quill(0,1));
    for(const [z,ink] of [[0,'#1a0906'],[.32,shade],[.52,'#29100a'],[.78,shade],[1,'#30130d']])leaf.addColorStop(z,ink);
    const stamp=(die,sign,from=0,to=1,amount=1,inset=0)=>{
      const points=[];
      for(let i=0;i<=40;i++){
        const r=mix(from,to,i/40),[x,z]=press(die,r,sign);
        const b=quill(x*(inset<0?.876:1),z+inset);
        if(amount===1){points.push(b);continue}
        const [x0,y0]=press(brows[dies.indexOf(die)],r,sign);
        points.push(blend(original(x0,y0*H/.65),b,amount))
      }
      return points;
    };
    if(solid>0){
      for(const sign of [-1,1]){
        for(let j=3;j>0;j--){
          const part=ease(age,.127+.041*j,.805+.059*j);
          const edge=stamp(dies[j],sign,0,1,part);
          outline(edge,leaf,gold,.0075*lineUnit,solid*(.85+.15*part));
          if(part>.1){
            const detail=stamp(dies[j],sign,.059,.428,part,.012);
            g.globalAlpha=solid*part*.77;
            stroke(g,detail,max(.56,.0041*lineUnit),j===2?dye:silk)
          }
        }
      }
      const crest=ease(age,.103,.893);
      const rim=[...stamp(dies[0],1,0,1,crest),...stamp(dies[0],-1,0,1,crest).reverse()];
      outline(rim,leaf,gold,.0095*lineUnit,solid*(.41+.59*crest));
      for(const d of [-1,1]){
        g.globalAlpha=solid*.88*crest;
        stroke(g,stamp(dies[0],d,.083,.91,crest,-.015),lineUnit*.0046,silk);
      }
      g.globalAlpha=solid*crest;
      for(const [z,r] of [[.7,.009],[1.047,.009]]){
        const hinge=z>1?rim[40]:quill(0,z);
        bead(g,...hinge,r*lineUnit,gold);
        bead(g,...hinge,r*lineUnit*.42,silk)
      }
    }
    const bright=lost*ease(age,.04,.26)*(1-ease(age,.24,.599));
    if(bright>0){
      const cuts=chaseEnamel(id);
      for(let k=0;k<2;k++){
        g.beginPath();
        for(const b of cuts){
          if(b.rank!==k)continue;
          const bend=ease(age,.066+b.delay,.735+b.delay);
          for(let j=0;j<b.samples.length;j++){
            const [x,y,dx,z]=b.samples[j];
            const xy=blend(original(x,y),quill(dx,z),bend);
            if(j===0)g.moveTo(...xy);else g.lineTo(...xy)
          }
        }
        g.globalAlpha=bright*[.66,.54][k];
        g.strokeStyle=k?silk:gold;
        g.lineWidth=max(.53,W*(k?.0045:.0069));g.stroke()
      }
    }
    if(formed>0){
      const shaft=[];
      for(let i=0;i<=40;i++)shaft.push(quill(0,mix(.11,.738,i/40)));
      g.globalAlpha=ease(age,.15,.84)*lost;
      stroke(g,shaft,lineUnit*.017,'#401908');
      stroke(g,shaft,lineUnit*.0091,gold);
      stroke(g,shaft,lineUnit*.0034,'#ffe6ad')
    }

    const close=ease(age,.143,.932),eyeInk=ease(age,.03,.22)*lost;
    const upper=[[0,.675],[.043,.728],[.08,.803],[.063,.89],[0,.956]];
    if(eyeInk>0){
      // The two upper eyelids form the opposite edges of one ocellus.
      // The lower lids align on the shaft, disappearing under the enamel.
      for(let j=0;j<2;j++){
        const eye=apertures[id][j],sign=j?1:-1;
        const lens=[];
        for(let i=0;i<8;i++){
          const k=j?i:(12-i)%8;
          const a=original(eye[2*k]-.5,(eye[2*k+1]-.5)*H);
          const [dx,z]=i<5?upper[i]:[0,1.24-.071*i];
          lens.push(blend(a,quill(sign*dx,z),close))
        }
        const smoothed=[];
        for(let i=0;i<8;i++){
          const a=lens[(i+7)%8],b=lens[i],c=lens[(i+1)%8],d=lens[(i+2)%8];
          for(let h=0;h<7;h++){
            const f=h/7;
            smoothed.push([0,1].map(m=>b[m]+.5*f*((c[m]-a[m])+f*(2*a[m]-5*b[m]+4*c[m]-d[m]+f*(3*(b[m]-c[m])+d[m]-a[m])))))
          }
        }
        outline(smoothed,'#0e0606',gold,.0069*W,eyeInk);
      }
    }
    g.restore()
  }
  // The inlaid petals sit in the exact plane of roundMarquetry's rosette.
  // The quiet state and the film keep their original plates.
  const petal=new Path2D('M0 -28 C-77 -112 -96 -179 -36 -235 C-20 -249 -4 -272 0 -312 C4 -272 20 -249 36 -235 C96 -179 77 -112 0 -28Z');
  const fillet=new Path2D('M0 -29 Q-7 -85 -35 -133 C-60 -181 -4 -214 0 -264 C4 -214 60 -181 35 -133 Q7 -85 0 -29Z');
  const scroll=new Path2D('M6 -65 C71 -194 146 -96 91 -74 C60 -64 51 -103 75 -108 C93 -111 95 -91 82 -89 M53 -190 C20 -225 86 -250 117 -219 C155 -180 107 -113 76 -158 C58 -188 100 -205 105 -182 C108 -169 91 -164 92 -176 M46 -223 C89 -316 143 -264 117 -242 C100 -232 92 -248 104 -254');
  const sprig=new Path2D('M-125 -259 C-108 -307 -26 -422 47 -398 S99 -255 162 -275 M-164 -297 Q-103 -346 -76 -400 Q-52 -451 -104 -445 C-136 -441 -123 -403 -102 -415 C-92 -425 -105 -430 -109 -422 M-78 -395 Q-53 -469 -13 -474');
  function sparkle(g,x,y,size,amount,tint='#ffe0af'){
    if(amount<.012)return;
    g.save();g.translate(x,y);
    g.globalAlpha*=amount;
    shine(g,0,0,size*2.55,.74);
    g.fillStyle=tint;
    g.beginPath();g.moveTo(0,-size);
    for(const sign of [1,-1]){
      g.quadraticCurveTo(0,0,sign*size*.66,0);
      g.quadraticCurveTo(0,0,0,sign*size);
    }
    g.fill();bead(g,0,0,max(.65,size*.17),'#fff2d4');g.restore();
  }
  function lightPetal(g,i,brightness,accent){
    const blush=colors[i],alpha=g.globalAlpha;
    g.lineWidth=2.1;
    g.globalAlpha=alpha*(.055+.24*brightness+.41*accent);
    g.strokeStyle='#ffcc83';g.stroke(petal);
    g.fillStyle=blush;g.globalAlpha=alpha*(.017+.067*brightness+.18*accent);
    g.fill(fillet);
    g.strokeStyle=blush;g.globalAlpha=alpha*(.13+.36*brightness+.43*accent);g.stroke(fillet);
    g.lineWidth=1.85;
    g.globalAlpha=alpha*(.048+.34*brightness+.44*accent);g.strokeStyle='#f8bf74';g.stroke(sprig);
    for(const d of [-1,1]){
      g.save();g.scale(d,1);
      g.stroke(scroll);
      g.beginPath();g.moveTo(0,-45);g.bezierCurveTo(6,-174,61,-145,0,-249);
      g.moveTo(0,-93);g.bezierCurveTo(-8,-178,28,-167,0,-239);
      g.strokeStyle=blush;g.stroke();g.restore()
    }
    g.globalAlpha=alpha;
    sparkle(g,0,-329,13+11*accent,.76*brightness+.84*accent,blush);
  }
  function ripple(g,x,y,radius,flat,power,phase,tint){
    if(phase<0||phase>=1||power<=.01)return;
    g.save();g.translate(x,y);
    const base=g.globalAlpha*power;
    g.strokeStyle=tint;
    for(let k=0;k<3;k++){
      const p=phase-k*.082;
      if(p<=0)break;
      const r=radius*(1-(1-p)**1.7);
      g.globalAlpha=base*(1-phase)**1.48*(k===0?.72:.38);
      g.lineWidth=k===0?.95:.62;
      for(let d=0;d<2;d++){
        const a=phase*.85+d*PI-.4+k*.2;
        g.beginPath();g.ellipse(0,0,r,r*flat,0,a,a+PI-.12-.55*phase);g.stroke()
      }
    }
    g.restore()
  }
  // A pendant loosens from the host's brow, falling onto the lacquer.
  function fallingJewel(g,x,y,r,flat,clock){
    const p=clock%5.4;
    if(p<1.19){
      const q=p/1.19,fall=q**2.62;
      const start=-r*.298,cy=y+start*(1-fall);
      g.save();g.globalAlpha*=ease(q,0,.24);
      const l=r*(.015+.046*q*q);
      const gold=g.createLinearGradient(x,cy-l*2.3,x,cy);
      gold.addColorStop(0,'#dc814000');gold.addColorStop(1,'#ffdf97c2');
      g.strokeStyle=gold;g.lineWidth=.95;
      g.beginPath();g.moveTo(x,cy-l*2.35);g.lineTo(x,cy);g.stroke();
      g.translate(x,cy);g.scale(r*.0082,r*.0082);
      g.fillStyle='#af5625';g.strokeStyle='#f7d087';g.lineWidth=.24;
      g.beginPath();g.moveTo(0,-l/(r*.0082));
      g.bezierCurveTo(.2,-1.7,1.12,-.7,.86,.26);
      g.bezierCurveTo(.53,1.23,-.53,1.23,-.86,.26);
      g.bezierCurveTo(-1.12,-.7,-.2,-1.7,0,-l/(r*.0082));g.fill();g.stroke();
      shine(g,0,0,5.3,.56);bead(g,-.31,-.32,.42,'#fff3cb');g.restore();
    }else{
      const age=p-1.19;
      sparkle(g,x,y,r*(.018+.034*sin(PI*clamp(age/.91))),1-ease(age,.03,1.28));
      ripple(g,x,y,r*.657,flat,.85,age/2.47,'#ffc374');
      if(age<.8)for(let j=0;j<13;j++){
        const q=age/.8,a=j*2.4,v=r*(.072+.099*seed(j))*q;
        const lift=(.016+.12*seed(j+70))*4*q*(1-q);
        sparkle(g,x+v*cos(a),y+flat*v*sin(a)-lift*r,r*(.0035+.003*seed(j+8)),sin(PI*q)**.76)
      }
    }
  }
  // A strip of rolled silk. Its two edges exchange places at the twist.
  function seatRibbon(g,x,y,seat,r,i,t,reach){
    if(reach<.015)return;
    // Let the silk tuck under the nearest temple, clear of the eye cutouts.
    const dir=seat.x<x?-1:1;
    const endX=i===6?seat.x:seat.x-dir*seat.k*.159;
    const endY=seat.y+seat.k*(i===6?.072:i===1?-.041:-.026);
    const dx=endX-x,dy=endY-y;
    const dye=colors[i],bow=.054*sin(1.63*t+i*.37);
    const pts=i===6
      ?[ [x,y],[x+r*(.14+bow),y+.35*dy],[x-r*(.145+bow),y+.59*dy] ]
      :[ [x,y],[x+.32*dx+dir*.125*r,y+.35*dy+(.09+bow)*r],
        [x+.61*dx-dir*.142*r,y+.68*dy-(.195+bow)*r] ];
    const head=ease(reach,.01,.94),dots=[];
    const path=[...pts,[endX,endY]];
    for(let k=0;k<=56;k++){
      const f=k*head/56,[px,py]=ribbonCubic(path,f);
      const d=r*.011*sin(PI*f)*sin(8*f+1.53*t+i);
      dots.push([px+.43*d,py-d])
    }
    const glint=head<.996?.94:(t*.54)%1;
    satin(g,dots,r,r*.014*head,t,.42*i-.56*t,glint,reach);
    const tip=dots[Math.round(56*glint)];
    sparkle(g,tip[0],tip[1],.015*r,head<.996?.98:sin(PI*glint),dye);
  }
  // One ornament for each guest. All geometry is relative to the engraving.
  function signature(g,i,x,y,w,h,emphasis,t,accent){
    const dye=colors[i],life=min(1,emphasis+accent);
    if(life<.012)return;
    g.save();g.globalAlpha*=life;
    g.translate(x,y);
    g.globalCompositeOperation='lighter';
    g.save();g.scale(1,.22);shine(g,0,h*1.76,w*.63,.45,'192,105,44');g.restore();
    g.lineCap='round';g.strokeStyle=dye;g.lineWidth=.84;
    const time=t*.37;
    const gem=(a,b,r,f=1)=>{
      g.save();g.globalAlpha*=f;
      const u=a*w,v=b*h,s=r*w;
      g.strokeStyle=dye;g.lineWidth=.7;
      g.beginPath();g.arc(u,v,s,0,tau);g.stroke();
      sparkle(g,u-s*.53,v-s*.72,s*.65+1,.79,dye);
      g.restore()
    };
    if(i===6){
      // The host recalls the angular fan from the portrait.
      const open=min(1,life*1.13);
      g.globalCompositeOperation='source-over';
      for(let j=-3;j<=3;j++){
        g.save();g.translate(0,-.018*w);g.rotate(j*.268*open);
        const len=(.608-.011*j*j)*w/690*open;
        g.scale(len,len);g.globalAlpha*=.86;
        plume(g,j,.18+.14*cos(t*1.7-j*.76),plumeInk(g));
        g.restore()
      }
    }else if(i===3){
      for(let j=0;j<10;j++){
        const q=(time*.81+j*.367)%1;
        gem((seed(j+71)-.5)*.79+.04*sin(q*5+j),-.07-q*.81,.009+.037*seed(j+8),sin(PI*q));
      }
    }else if(i===0){
      for(let j=0;j<9;j++){
        const a=j*PI/8,sw=.5+.5*sin(2.36*t-j*.61);
        gem(.455*cos(a),-.28-.29*sin(a)-.075*sw,.008+.012*sw,.28+.67*sw)
      }
    }else if(i===1){
      for(let k=0;k<8;k++){
        const line=[];
        for(let j=0;j<=48;j++){
          const v=j/48;
          line.push([w*(.23+v*.51),h*(-.09-.49*v+(.04+.036*v)*sin(10*v-1.89*t+k*.21)+.019*k)])
        }
        stroke(g,line,.74,k%3?'#bcb3b74d':'#ede3de90');
      }
    }else if(i===2){
      for(let j=0;j<16;j++){
        const q=(j*.33+t*.53)%1;
        const dx=(seed(70+j)-.5)*(.071+.14*q);
        bead(g,w*dx,h*(.21+.489*q),.68+.83*seed(j+2),'#fbd89a');
      }
      sparkle(g,0,h*(.53+.19*((t*.75)%1)),w*.042,.8)
    }else if(i===4){
      for(let j=0;j<4;j++){
        const q=(j*.275+time*.72)%1;
        const a=w*(.395-.72*q),b=h*(-.26-.247*sin(q*PI));
        sparkle(g,a,b,w*.047,sin(PI*q),'#e0edb4')
      }
      gem(-.33,.50+.16*(time%1)**2,.02,sin(PI*(time%1)));
    }else{
      for(const d of [-1,1])for(let n=0;n<5;n++){
        const q=.5+.5*cos(2.7*t-.45*n);
        const wing=[[.04,-.01],[.23,-.62-.22*q+n*.083],[.37,-.22+n*.06],[.56+.025*n,-.7+.125*n-.19*q]];
        const path=wing.map(([a,b])=>[w*d*a,h*b]);
        g.beginPath();g.moveTo(...path[0]);g.bezierCurveTo(...path.slice(1).flat());
        g.strokeStyle=n%2?'#ff988872':'#ffbb7eb2';g.stroke();
        if(n===2)sparkle(g,...path[3],w*.029,.74)
      }
    }
    g.restore()
  }

  function afterMidnight(g,w,h,t,P,options,moon){
    const {responses,wakes,focus}=options;
    const power=ease(t,cue.end,cue.end+.94)*(1-ease(focus,.01,.66));
    if(power<=.001)return;
    const r=P(0,0,0).k,x=P.cx,y=P.cy,flat=sin(P.height),clock=t-cue.end;
    const arrival=clock%5.4-1.19;
    const pause=1-max(...responses);
    const accents=[];
    g.save();g.globalAlpha*=power;
    // Raking light across the lacquer. Long, interrupted strokes point back to the moon.
    g.save();
    const glint=x+r*(-.19+.06*sin(clock*.69));
    g.translate(glint,y-r*.092);g.scale(1,.24);
    shine(g,0,0,r*.32,.11+.05*sin(clock*1.52),'249,168,99');
    for(let j=0;j<25;j++){
      const a=j*6.259,v=(seed(185+j)-.5)*r*.61;
      const dx=sin(7*j)*r*.049,span=r*(.03+.12*seed(53+j));
      g.strokeStyle='#edab66';g.lineWidth=2.8;
      g.globalAlpha=power*(.052+.051*sin(t*1.62+a*7+v*.037));
      g.beginPath();g.moveTo(dx-span,v);g.lineTo(dx+span,v);g.stroke();
    }
    g.restore();
    const angle=clock*.49;
    // The gilded scrollwork stays fixed as a highlight passes from seat to seat.
    for(let j=0;j<7;j++){
      const i=ids[j],a=PI-angles[j],d=colors[i];
      const intensity=(.5+.5*cos(a-angle))**8*pause;
      const wake=arrival>0?sin(PI*clamp(arrival/1.58))**2:0;
      const beam=responses[i],life=min(1,.81*intensity+.32*wake);
      const k=r*.82*1.15/1152;
      g.save();g.translate(x,y);g.scale(k,k*flat);g.rotate(a);
      g.globalCompositeOperation='lighter';
      lightPetal(g,i,life,beam);g.restore();
      const seat=P(...xyz(angles[j],.785,.088));
      if(beam>.02&&i!==6)seatRibbon(g,x,y,seat,r,i,t,beam);
      const pulse=(.5+.5*cos(a-angle+.35))**23*pause;
      accents[i]={life:.62*pulse*power,beam:beam*power};
      const base=P(...xyz(angles[j],.785,.015));
      if(pulse>.025||beam>.015){
        const width=seat.k*(i===6?.476:.359);
        g.save();g.globalAlpha*=max(beam,.6*pulse);
        g.translate(base.x,base.y);g.scale(1,.28);
        shine(g,0,0,width*.61,.44,'226,143,74');
        g.strokeStyle=d;g.lineWidth=1.03;
        const q=t*.94+j*.88;
        for(let k=0;k<2;k++){
          g.beginPath();g.ellipse(0,0,width*(.53+.046*k),width*(.31+.044*k),0,q+k*PI,q+2.45+k*PI);g.stroke();
        }
        g.restore()
      }
    }
    fallingJewel(g,x,y,r,flat,clock);
    // A gust grazing the bare tabletop leaves only a few short-lived ripples.
    for(const mark of wakes){
      const p=(t-mark.t)/1.18;
      if(p<1)ripple(g,mark.x,mark.y,r*.129,flat,.69*(1-focus),p,'#f1bc73');
    }
    // A few glints in the sidelight pick up the flying gold thread.
    for(let j=0;j<18;j++){
      const q=(clock*.115+seed(j+26))%1;
      const a=j*2.4+.25*q;
      const m=P(...xyz(a,.876+.093*seed(82+j),.043+.289*q));
      sparkle(g,m.x+r*.058*sin(q*4+j),m.y,r*(.003+.008*seed(31+j)),(.38+.21*cos(t*2+j))*sin(q*PI)**2)
    }
    if(moon[1]>0){
      const gap=(w*.5-moon[0])/107;
      for(let j=0;j<4;j++){
        const mx=w*.5+(j%2?1:-1)*gap*(j<2?553:450);
        const my=moon[1]+gap*(j<2?-5:146);
        sparkle(g,mx,my,r*.015,.84*(.5+.5*cos(1.84*clock+j*1.68))**6);
      }
    }
    g.restore();
    return accents;
  }
  // Coordinates shared with stitch(), in the plane of each engraved plate.
  function embroideryPoint(id,index,x,y,W,reverse=false){
    const [l,b,r,d]=nocturneForms[id].rect,path=nibs[id][index];
    const j=reverse?path.length-2:0,scale=id===6?721/500:1254/880;
    return {x:x+W*((path[j]*scale-(id===6?0:l))/(r-l)-.5),
            y:y+W*((path[j+1]*scale-(id===6?0:b))-.5*(d-b))/(r-l)}
  }
  function initialWidth(u,n,aspect){
    return min(u*(n>=4?.355:n<2?.326:.361),u*(n<2?.185:.21)/aspect);
  }
  function crestPoint(head,j){
    return embroideryPoint(6,[4,5,2,3,0,1][j],head.x,head.y,head.width,j===1)
  }
  // Partition the actual gold chasing, keeping the adjacent strokes of
  // the crest, outer corners and eye rims together on the way out.
  let unwound;
  function splitEngraving(){
    const [l,b,r,d]=nocturneForms[6].rect;
    const bundles=Array.from({length:6},()=>[]);
    for(const [rank,distance,...line] of goldChasing[6]){
      const path=[];
      for(let n=0;n<line.length;n+=2){
        path.push([(line[n]-(r-l)/2)/(r-l),(line[n+1]-(d-b)/2)/(r-l)]);
      }
      const [x,y]=path[path.length>>1],side=x<0?0:1;
      const row=y<-.091&&abs(x)<.235?0:abs(x)>.293?1:2;
      bundles[2*row+side].push({rank,path,delay:rank*.026+.055*seed(127*x+693*y),phase:seed(40*x+93*y)})
    }
    return bundles;
  }
  function distribute(g,t,w,h,P,head){
    if(t<3.76||t>=firstStroke(order.length-1)+1.22)return;
    unwound ||= splitEngraving();
    const u=min(h,w/1.54);
    g.save();g.lineJoin=g.lineCap='round';g.globalCompositeOperation='screen';
    for(let j=0;j<6;j++){
      const arrival=firstStroke(j),age=guestAge(t,j);
      if(t>=arrival+1.22)continue;
      const side=j%2?1:-1,row=j>>1,id=order[j],d=side*u;
      const dest=P(...xyz(angles[ids.indexOf(id)],.785,.088));
      const [dx,dy]=loom(w,h,P,j,age,dest);
      const W=initialWidth(u,j,faces[id].height/faces[id].width);
      const a=crestPoint(head,j),b=embroideryPoint(id,0,dx,dy,W);
      const c={x:a.x+d*[.151,.236,.116][row],y:a.y+u*[-.19,-.024,.067][row]};
      const e={x:b.x-d*[.098,-.063,.236][row],y:b.y+u*[.103,-.253,-.131][row]};
      const rail=silkenPath(a,b,c,e,u);
      const start=3.93+.036*row;
      const launch=ease(t,3.76,4.08);
      const drawn=ease(t,start,arrival);
      const tail=ease(t,4.24+row*.038,arrival+1.1);
      g.globalAlpha=launch;
      sewing(g,[[a.x,a.y],[c.x,c.y],[e.x,e.y],[b.x,b.y]],u,t,drawn,tail,.93,1.49,'#f5cb87');
      const last=travel(rail,drawn,0);
      g.globalAlpha=launch*(1-ease(t,arrival,arrival+.32));
      shine(g,...last,.035*u,.48);bead(g,...last,.00172*u,'#fff2c8');
      // Bend every short scroll into the travelling thread. They arrive
      // at the exact first stroke in the guest's own coordinate system.
      for(let tier=0;tier<3;tier++){
        g.beginPath();
        for(const {rank,path,delay,phase} of unwound[j]){
          if(tier!==rank)continue;
          const pull=ease(t,start-.095+delay+phase*.23,4.57+delay+phase*.25);
          const z=ease(t,start+delay+phase*.14,arrival+.08+phase*.64);
          for(let k=0;k<path.length;k++){
            const f=k/(path.length-1);
            const pos=clamp(z+sin(PI*z)*(.12*(f-.5)+.061*(phase-.5)));
            const shift=sin(PI*pos)*(.041*(phase-.5)*cos(7*pos+3*phase-3*t)+.006*sin(f*PI+6*phase));
            const [x,y]=travel(rail,pos,shift);
            const tx=mix(head.x+head.width*path[k][0],x,pull);
            const ty=mix(head.y+head.width*path[k][1],y,pull);
            if(!k)g.moveTo(tx,ty);else g.lineTo(tx,ty);
          }
        }
        g.globalAlpha=launch*(1-ease(t,arrival+.07,arrival+.77))*(tier===0?.91:.67);
        g.lineWidth=u*(tier===0?.00133:.00084);
        g.strokeStyle=['#ffdda5','#efb263','#c57c43'][tier];g.stroke()
      }
    }
    g.restore()
  }

  // Each returning shaft writes a part of the host mask from its own root.
  function reweave(g,t,u,head,n,root,quill){
    const row=n>>1,side=n%2?1:-1;
    const at=cue.reform-.37+.058*row,thread=t-at;
    if(thread<=0||thread>1.67)return;
    const eye=quill(0,448/547),point=crestPoint(head,n);
    const d=side*head.width;
    const from=sin(PI*ease(thread,0,1.33));
    const route=[eye,[mix(eye[0],root[0],.33),mix(eye[1],root[1],.33)],
      [mix(eye[0],root[0],.67),mix(eye[1],root[1],.67)],root,
      [root[0]+d*.066,root[1]+.083*u],[point.x+d*(.062+.044*row),point.y-.175*head.width],[point.x,point.y]];
    sewing(g,route,u,t,ease(thread,0,.93),ease(thread,.63,1.62),.84*from,.69,'#ffdb95');
    shine(g,root[0],root[1],.036*u,.59*from);
    shine(g,point.x,point.y,.041*u,.43*from*ease(thread,.32,.85))
  }
  // The glass rocks about the edge of its foot. The free surface in glass()
  // is gravity-aligned, with a second, delayed wave trailing the motion.
  function nightBreeze(t){
    const age=t-cue.crowned;
    const strength=ease(age,-.37,.1)*(1-ease(age,2.65,3.34));
    return strength*(1.49*sin(3.76*age+.51)+.43*sin(7.72*age-.28))
  }
  function lastGlass(g,P,t,u){
    const lit=ease(t,cue.crowned-.93,cue.crowned-.07)*(1-ease(t,cue.release+.05,cue.release+1.13));
    if(lit<.002)return;
    const seat=P(.281,0,-.25),size=seat.k*.12;
    const age=t-cue.crowned;
    const impact=ease(age,-.32,.015)*(1-ease(age,2.75,3.3));
    const tilt=impact*(.082*sin(4.46*age+.25)+.017*sin(8.3*age-.34));
    const slosh=impact*(.87*sin(4.46*(age-.21)+.25)+.27*sin(8.3*age-1.2));
    const foot=size*21/92,base=seat.y+(1-lit)*size*.27;
    const point={x:seat.x+sin(tilt)*foot*.16,y:base-abs(sin(tilt))*foot};
    g.save();g.globalAlpha=lit;
    g.save();g.translate(point.x,base);g.scale(1,.135);
    shine(g,0,0,size*.67,.65,'3,1,1');shine(g,0,0,size*.46,.17+.04*slosh,'248,152,56');
    g.scale(1,-1.15);g.globalAlpha*=.14;
    glass(g,{x:0,y:0},size,t,0,tilt,slosh);g.restore();
    g.globalAlpha*=.91;
    glass(g,point,size,t,impact*(.18+.56*cos(4.46*age)**6),tilt,slosh);
    g.restore();
  }
  function portraitCandle(g,p,side,t,u,coast,head){
    const left=side<0;
    const height=p.k*(left?.334:.255);
    const rise=ease(t,cue.crowned-.75,cue.crowned-.14);
    const die=ease(t,cue.release+(left?.27:.025),cue.release+(left?.95:.71));
    const power=(left?1-ease(t,cue.bell+.13,cue.bell+.54)+rise:1)*(1-die);
    const wind=.15*sin(t*1.45)+.66*sin((1-power)*PI)+nightBreeze(t-(left?0:.16));
    const alive=ease(t,cue.crowned-.72,cue.crowned)*(1-ease(t,cue.release,cue.release+.63));
    const flameY=p.y-height*.92;
    g.save();g.globalAlpha=1-coast;
    if(left&&t>cue.crowned-1.29&&t<cue.crowned+.12){
      const [x,y]=crownRib(head,-1,1,t)(448/547);
      const q=t-cue.crowned;
      sewing(g,[[x,y],[x-.089*u,y-.151*u],[p.x+.072*u,flameY-.063*u],[p.x,flameY]],
        u,t,ease(q,-1.29,-.56),ease(q,-.69,.12),.62,.45);
    }
    if(alive*power>.005){
      shine(g,p.x+height*.027*wind,flameY,height*.68,alive*power*(.18+.072*wind),'255,172,82');
      g.save();g.translate(p.x,p.y);g.scale(1,.19);
      shine(g,.064*height*wind,0,.66*height,alive*power*(.31+.109*wind),'250,151,65');g.restore()
    }
    chamberLight(g,p.x,p.y,height,t+.34*side*alive,power,wind);
    g.restore();
  }
  // A rolled satin strip. The signed width carries the turn of the fabric:
  // obverse and reverse swap edges, including the two chased gold hems.
  function satin(g,points,unit,halfWidth,t,phase,light,alpha){
    if(alpha<.008||halfWidth<.25)return;
    const last=points.length-1;
    let length=0;
    const vertices=points.map(([x,y],j)=>{
      const a=points[max(0,j-1)],b=points[min(last,j+1)];
      const dx=b[0]-a[0],dy=b[1]-a[1],mag=Math.hypot(dx,dy)||1;
      if(j)length+=Math.hypot(x-a[0],y-a[1]);
      return {x,y,ax:dx/mag,ay:dy/mag,s:length}
    });
    if(length<unit*.007)return;
    g.save();g.globalAlpha*=alpha;g.lineJoin=g.lineCap='round';
    const base=g.globalAlpha;
    const rail=(v,k)=>[v.x-v.ay*k*v.w,v.y+v.ax*k*v.w];
    const ridge=[],hem=[],hem2=[],shadow=[],glow=[],grains=[];
    let next=unit*.049;
    for(const v of vertices){
      const f=v.s/length,twist=phase+v.s/unit*10.9+.49*sin(6*f-1.8*t)+.31*sin(1.59*t+phase);
      const face=cos(twist),pulse=Math.exp(-(((f-light)/.105)**2));
      const taper=(.46+.54*ease(f,0,.097))*(1-.98*ease(f,.857,1));
      v.w=halfWidth*taper*(.13+.87*abs(face))*(face<0?-1:1);
      v.tint=(.48+.45*face+.07*sin(twist*3))*(.9+.10*sin(f*9-t));
      v.lit=pulse;
      ridge.push(rail(v,.49));hem.push(rail(v,1));hem2.push(rail(v,-1));
      shadow.push(rail(v,-.62));glow.push(rail(v,.75));grains.push(rail(v,-.18))
    }
    g.save();g.translate(0,unit*.004);
    stroke(g,vertices.map(v=>[v.x,v.y]),halfWidth*.93,'#090103b3');g.restore();
    // Small facets follow the weave instead of a rectangular gradient.
    for(let i=1;i<=last;i++){
      const v=vertices[i],c=v.tint,d=v.lit;
      g.beginPath();g.moveTo(...hem[i-1]);g.lineTo(...hem[i]);g.lineTo(...hem2[i]);g.lineTo(...hem2[i-1]);g.closePath();
      g.fillStyle='rgb('+Math.round(69+98*c+35*d)+' '+Math.round(7+14*c+22*d)+' '+Math.round(21+17*c+16*d)+')';
      g.strokeStyle=g.fillStyle;g.lineWidth=.73;g.fill();g.stroke();
    }
    const pen=max(.5,unit/890);
    stroke(g,shadow,.93*pen,'#30030bc7');stroke(g,ridge,1.02*pen,'#ff9b813f');
    stroke(g,glow,.64*pen,'#ffcf9f74');stroke(g,grains,.53*pen,'#ea897340');
    stroke(g,hem,pen,'#e8b773ca');stroke(g,hem2,.74*pen,'#c68449bd');
    // Small paired leaves woven into the wider, unturned sections.
    for(const v of vertices){
      if(v.s<next)continue;
      next+=unit*.031;
      if(abs(v.w)<unit*.0051)continue;
      const size=abs(v.w);
      g.save();g.translate(v.x,v.y);g.transform(v.ax,v.ay,-v.ay,v.ax,0,0);
      g.scale(size,v.w);g.fillStyle='#ffc58585';
      g.beginPath();g.moveTo(-1.12,0);g.quadraticCurveTo(-.43,-.78,.49,-.42);
      g.quadraticCurveTo(-.18,-.29,-.53,0);g.quadraticCurveTo(.03,.29,.71,.38);
      g.quadraticCurveTo(-.23,.64,-1.12,0);g.fill();
      bead(g,.93,0,.13,'#ffdf9caa');g.restore()
    }
    if(light>-.13&&light<1.13){
      g.globalAlpha=base*ease(light,-.13,.07)*(1-ease(light,.94,1.13));
      const p=vertices.findIndex(v=>v.s>=clamp(light)*length);
      if(p>=0){
        const H=hem[p];shine(g,...H,unit*.024,.47);
        stroke(g,hem.slice(max(0,p-3),p+4),1.21*pen,'#ffe4ae');bead(g,...H,pen*1.13,'#fff0bb')
      }
    }
    g.restore()
  }

  // One knot and two free ends. Each end has its own clock, offset by
  // exactly one stroke. Its arc crosses a place setting every two strokes.
  function ribbonFlight(t,side){
    const a=(t-firstStroke(side>0?1:0))/(2*cue.interval);
    if(a<0)return .5*clamp(1+a)**2;
    if(a<2)return .5+a;
    const stop=side<0?3.55:3.385;
    const f=clamp((a-2)/(2*(stop-2)));
    return 2.5+(stop-2)*f*(2-f)
  }
  function ribbonArc(P,side,t,z,u){
    const a=PI-z*step,age=t-cue.bell;
    const thrown=sin(PI*ease(t,3.64,8.46));
    const recoil=sin(PI*ease(age,.05,2.91));
    const hit=t-cue.contact-.128*(3.5-z);
    const ripple=hit>0?sin(hit*15.1)*Math.exp(-hit*4.4):0;
    const move=.25+.75*thrown;
    const curl=sin(z*PI*.5)*sin(a);
    const wave=sin(5.4*z-2.63*t+side*.57);
    const r=.978+.038*sin(a)**4+.041*sin(z*5.9+1.8*side)*sin(a)+(.047*move*wave+.03*ripple)*sin(a);
    const lift=.163*toastAt(t)*(1-ease(z,.405,1.02));
    const y=.003+lift+.043*thrown+(.046*move*wave+.03*ripple)*sin(a)+.13*recoil*sin(a);
    const q=P(...xyz(side*a,r,y));
    // The two ends cross and turn back over the front lip of the table.
    const f=ease(z,2.49,3.56);
    return [q.x+u*side*(.052*curl-.079*f),q.y+u*(.026*move*sin(z*7.15-t*2.4)*sin(a)
        +.038*sin(PI*f*2+1.21*side)*f+.014*side*f)]
  }
  function ribbonCubic(path,f){
    const q=f*(path.length-1)/3,i=min((q|0)*3,path.length-4);
    const a=q-i/3,b=1-a;
    return [0,1].map(k=>b*b*b*path[i][k]+3*a*b*b*path[i+1][k]+3*b*a*a*path[i+2][k]+a*a*a*path[i+3][k])
  }
  function sash(g,head,w,h,t,P,options){
    const {film,quiet,focus=0}=options;
    if(t<.74||quiet||focus>.62)return;
    const u=min(h,w/1.54),W=head.width,age=t-cue.bell;
    const table=age>1.68&&age<3.31?camera(w,h,cue.bell+1.68,0):P;
    const root=[head.x-W*.409,head.y+W*.039];
    const entry=1-ease(t,3.44,4.43),walk=ease(t,1.5,3.69);
    const lower=ease(t,cue.release+.16,cue.end);
    const waiting=(1-ease(focus,.015,.62))*(1-.26*lower);
    const windowLight=sin(PI*ease(t,cue.crowned-.16,cue.release+.12));
    const wind=.51*sin(2.38*t)+.21*sin(4.3*t+.3)+.24*windowLight*nightBreeze(t);
    const settle=ease(t,7.6,cue.painted)*(1-ease(age,.1,1.25));
    const pull=ease(age,.86,3.16),spread=ease(t,3.47,4.72);
    const flying=spread*(1-pull);
    const scale=mix(min(W*1.32,.407*u),W,1-entry);
    const at=(x,y)=>[root[0]+x*scale,root[1]+y*scale];
    // Keep the silk outside the eye openings as masks move from their
    // drawing positions to their seats. The shield follows the same loom.
    const guards=[];
    if(film&&t>=cue.draw&&age<.74){
      for(let j=0;j<6;j++){
        const id=order[j],a=angles[ids.indexOf(id)],pd=P(...xyz(a,.785,.088));
        const [cx,cy,high]=loom(w,h,P,j,guestAge(t,j),pd);
        const ratio=faces[id].height/faces[id].width;
        const width=mix(.359*pd.k,initialWidth(u,j,ratio),high);
        const force=ease(t,firstStroke(j),firstStroke(j)+.42)*(1-ease(age,.12,.74));
        guards.push({cx,cy,width,height:width*ratio,force})
      }
    }
    const guardHost=1-ease(t,4.13,4.55)+ease(t,cue.reform-.06,cue.reform+.33);
    for(const side of [1,-1]){
      const left=side<0,off=left?0:cue.interval;
      const open=ease(t,.74+off*.49,1.64+off*.55);
      if(open<.004)continue;
      const unpin=ease(t,3.38+off*.58,firstStroke(left?0:1)-.052);
      const gather=ease(age,.91+(left?.14:0),3.05);
      const circling=unpin*(1-gather);
      const beat=1.87*t-.27*side;
      const sway=sin(beat),flutter=sin(beat*1.57);
      const drift=walk*entry;
      // Long tail falls across the lacquer, short tail rolls back on itself.
      // During the portrait the two tips breathe with different delays.
      const long=[root,
        at(-.308,-.137+.025*sway),at(-.678,.102+.24*drift),at(-.39,.168+.38*drift),
        at(-.22,.207+.45*drift),at(-.067,.026+.67*drift),at(-.239,.079+.65*drift),
        at(-.45,.147+.655*drift),at(.01,.383+.059*wind+.52*drift),at(.324,.278+.036*sway+.65*drift),
        at(.585,.197+.045*flutter+.61*drift),at(.67,.394+.058*sway+.71*drift),at(.926,.322+.078*wind+.62*drift)];
      const short=[root,
        at(-.055,.061),at(-.095,.14),at(-.013,.178),
        at(.108,.218+.027*wind),at(.225,.141),at(.326,.20),
        at(.448,.267+.036*sway),at(.155,.33+.08*wind),at(.041,.315+.043*sway),
        at(-.163,.3+.046*wind),at(-.161,.445+.059*flutter),at(-.308,.411+.064*sway)];
      const resting=left?[root,at(-.235,.202),at(-.084,.308),at(.218,.276),
        at(.561,.24),at(.908,.425),at(.553,.511),
        at(.315,.579),[P.cx-.129*u,P.cy-.04*u],[P.cx,P.cy]]
        :[root,at(-.196,.05),at(-.261,.302),at(-.053,.159),
        at(.053,.078),at(-.227,.043),at(-.181,.25),at(-.143,.33),at(.05,.219),at(.147,.292)];
      const reach=ribbonFlight(t,side)*(1-.948*ease(age,.46+(left?.09:0),2.966));
      const dots=[],count=film?148:57;
      const tip=clamp((t-firstStroke(left?0:1))/(4*cue.interval));
      for(let i=0;i<=count;i++){
        const f=i/count;
        let [x,y]=ribbonCubic(left?long:short,f*open);
        if(lower){
          const b=ribbonCubic(resting,f);
          x=mix(x,b[0],lower);y=mix(y,b[1],lower);
        }
        const motion=sin(PI*f);
        const lift=motion*scale*(.014+.037*drift+.012*windowLight)*(1-.77*lower);
        y+=lift*sin(8.3*f-2.7*t+side);
        x+=lift*cos(6.3*f-2.35*t);
        if(circling>0||flying>0){
          const z=reach*f,arc=ribbonArc(table,side,t,z,u);
          const wave=sin(PI*circling),flown=age>0?1:-1;
          // The fold nearest the clasp changes course before the long tips.
          const pivot=ease(f,0,.58);
          const s=mix(flying,circling+wave*.209*(.43-f)*flown,pivot);
          x=mix(x,arc[0],s)+u*side*wave*f*(age>0?.219:.157);
          y=mix(y,arc[1],s)-u*wave*motion*(age>0?.153:.061);
        }
        if(guardHost>0){
          const over=1-ease(abs(x-head.x)/W,.167,.594+.47*ease(t,cue.reform-.75,cue.reform)*(1-ease(t,cue.reform+.26,cue.portrait)));
          const limit=head.y+W*(.23+.033*sin(10*f-.73*t));
          y+=over*guardHost*max(0,limit-y);
        }
        for(let j=left?0:1;j<guards.length;j+=2){
          const {cx,cy,width,height,force}=guards[j];
          if(!force)continue;
          const arcWeight=1-ease(abs(reach*f-((j>>1)+.5)),.34,.76);
          if(!arcWeight)continue;
          if(j===2||j===3){
            const dy=abs(y-cy)/height;
            x+=side*force*arcWeight*(1-ease(dy,.118,.84))*min(.057*u,max(0,.511*width-(x-cx)*side));
          }else{
            const dx=abs(x-cx)/width,dir=j<2?-1:1;
            y+=dir*force*arcWeight*(1-ease(dx,.21,.70))*min(.062*u,max(0,.472*height-(y-cy)*dir));
          }
        }
        dots.push([x,y])
      }
      const wide=mix(min(.0134*u,scale*.031),u*(.0099-.0024*settle),flying);
      const glint=!film&&left&&options.responses[6]>.01?1-options.responses[6]:flying>.93&&age<0
        ?(t<cue.painted?.96-.182*sin(PI*tip):1.13-1.31*clamp((t-cue.contact)/.81))
        :((t*.483+side*.16)%1.41)-.15;
      const edge=.46*side+1.6*pull-.41*t+.34*wind;
      const alpha=(1-.37*settle-.105*toastAt(t))*waiting*(left?1:.89)*(!film&&left?1-.44*max(...options.responses.slice(0,6)):1);
      satin(g,dots,u,wide*open*(left?1:.79),t,edge,glint,alpha);
      if(!film)continue;
      // A raised stitch travels from the actual hem to the chasing of
      // each guest. The curved end reaches its engraving on the downbeat.
      for(let row=0;row<3;row++){
        const j=2*row+(left?0:1),id=order[j],delta=t-firstStroke(j);
        if(delta<-.15||delta>.43)continue;
        const p=P(...xyz(angles[ids.indexOf(id)],.785,.088));
        const [dx,dy]=loom(w,h,P,j,guestAge(t,j),p);
        const W0=initialWidth(u,j,faces[id].height/faces[id].width);
        const b=embroideryPoint(id,0,dx,dy,W0),z=min(reach,row+.5);
        const from=dots[Math.round(count*z/max(.01,reach))],n=u*side;
        const path=[from,[from[0]+.076*n,from[1]-u*.069],[b.x+.087*n,b.y+.076*u],[b.x,b.y]];
        sewing(g,path,u,t,ease(delta,-.15,.003),ease(delta,.021,.42),.84,.52,'#e9a168',false);
        shine(g,...from,.034*u,.81*sin(PI*ease(delta,-.15,.286)));
        bead(g,...from,u*.0021*sin(PI*ease(delta,-.15,.35)),'#ffe8ac')
      }
    }
  }

  // A spread of cut-gold filaments follows one continuous cubic spline.
  // Measure the arc before advancing the highlights through tight turns.
  function sewing(g,pts,u,t,head,tail,alpha,spread=1,dye='#e3b374',live=true){
    if(head<=tail||alpha<=.008||u<1)return;
    const path=[],lengths=[],n=(pts.length-1)/3;
    let total=0;
    for(let j=0;j<n;j++){
      const [a,b,c,d]=pts.slice(3*j,3*j+4);
      for(let l=j?1:0;l<=96;l++){
        const q=l/96,r=1-q;
        const loc=k=>a[k]*r**3+3*b[k]*r*r*q+3*c[k]*r*q*q+d[k]*q**3;
        const x=loc(0),y=loc(1),last=path[path.length-1];
        if(last)total+=Math.hypot(x-last[0],y-last[1]);
        path.push([x,y]);lengths.push(total)
      }
    }
    if(total<2)return;
    const samples=path.map(([x,y],j)=>{
      const p=path[max(0,j-1)],z=path[min(path.length-1,j+1)];
      const phi=Math.atan2(z[1]-p[1],z[0]-p[0]),v=lengths[j]/total;
      return [x,y,-sin(phi),cos(phi),sin(v*PI),v]
    });
    g.save();g.globalCompositeOperation='screen';g.lineJoin=g.lineCap='round';
    const base=g.globalAlpha*alpha;
    const wire=g.createLinearGradient(...pts[0],...pts.at(-1));
    for(const [f,color] of [[0,'#996137'],[.2,dye],[.44,'#ffe7ac'],[.57,'#9b562e'],[.76,dye],[1,'#fcecba']])wire.addColorStop(f,color);
    for(let n=-2;n<=2;n++){
      const s=clamp(tail-.019*abs(n)),e=clamp(head-.022*abs(n));
      if(e<=s)continue;
      const points=[];let shineAt;
      for(const [x,y,dx,dy,v,f] of samples){
        if(f<s||f>e)continue;
        const twist=sin(f*7.3-t*2.1+n*.39);
        const r=spread*u*v*(.0057*n*twist+.006*cos(f*9+t*1.94)+.0025*n);
        const point=[x+dx*r,y+dy*r];points.push(point);
        if(!shineAt&&f>=s+(e-s)*((t*.52-n*.09+9)%1))shineAt=point;
      }
      if(points.length<2)continue;
      g.globalAlpha=base*(n===0?.34:.072);
      if(n===0)stroke(g,points,3.7,'#e7a1518a');
      g.globalAlpha=base*(n===0?.98:abs(n)===1?.81:.55);
      stroke(g,points,(n===0?1.22:.84)*min(1.38,u/740),wire);
      if(!n&&live){
        const p=points.at(-1);
        if(e<.986){shine(g,...p,u*.018,.88);bead(g,...p,1.48,'#fff3d5')}
        if(shineAt){shine(g,...shineAt,u*.013,.71);bead(g,...shineAt,1.13,'#fff0c6')}
      }
    }
    g.restore()
  }
  function spool(g,t,w,h,P,head,quiet){
    if(quiet)return;
    const u=min(h,w/1.54),x=P?.cx??w*.5,y=P?.flower??h*.519;
    if(t>.89&&t<4.87){
      for(const dir of [-1,1]){
        const sx=head.x+dir*.421*head.width,sy=head.y+head.width*.04;
        const drift=ease(t,1.51,3.84),reach=u*(.133+.113*drift);
        const curve=[[sx,sy],[sx+dir*.93*reach,sy-.62*reach],[sx+dir*1.4*reach,sy+reach*.29],[sx+dir*.82*reach,sy+.36*reach],[sx+dir*.31*reach,sy+.46*reach],[x+dir*u*.214,y+u*.151],[x,y]];
        sewing(g,curve,u,t,ease(t,.94,4.01),ease(t,2.61,4.82),.91,.89)
      }
    }
    if(t>=cue.draw&&t<cue.painted){
      for(let j=0;j<order.length;j++){
        const age=guestAge(t,j);
        if(age<=0||age>=4.83)continue;
        const id=order[j],dest=P(...xyz(angles[ids.indexOf(id)],.785,.088));
        const side=j%2?1:-1,row=Math.floor(j/2);
        const [dx,dy]=loom(w,h,P,j,age,dest),d=side*u;
        const nest=[[dx,dy],[dx+d*.122,dy-u*.072],[dx+d*.221,dy+u*.103],[dx+d*.138,dy+u*.091],
          [dx+d*.032,dy+u*.071],[dx-d*.113,dy+u*.08],[dx,dy]];
        sewing(g,nest,u,t,ease(age,1.34+row*.233,3.37+row*.155),ease(age,2.32+row*.26,4.38+row*.11),.73,1.02,colors[id]);
      }
    }
    if(t>=cue.end-.64&&P.focus<.98){
      // Low relief: a moving gleam visits the petals without moving the table.
      const cx=P.cx,cy=P.flower;
      const bright=(1-P.focus)*ease(t,cue.end-.64,cue.end+.67);
      const p=(a,r)=>[cx+u*r*cos(a),cy+u*r*.475*sin(a)];
      for(let j=0;j<2;j++){
        const a=t*.292+j*PI;
        const f=[p(a,.208),p(a+.78,.247),p(a+1.33,.258),p(a+1.88,.223)];
        sewing(g,f,u,t,1,0,.48*bright*(1-.47*ease(t,cue.end,cue.end+.82)),.52);
      }
    }
  }
  function joining(g,w,h,t,progress,focus,flame,wind,returning){
    const u=min(h,w/1.54),x=w*.5,y=h*.485;
    for(const d of [-1,1]){
      const power=flame[d===1?1:0];
      const cx=x+d*u*.283,cy=y+u*(d===1?-.006:-.056);
      const loop=progress<.99?sin(progress*PI):0;
      const point=[cx+wind*u*.005,cy];
      const head=clamp(progress*2.25+.18),tail=ease(progress,.49,1);
      const f=returning
        ?[point,[cx-d*u*.039,y-.167*u],[x+d*u*.099,y-.12*u],[x+d*u*.117,y+.021*u],
          [x+d*u*.127,y+.118*u],[x+d*u*.243,y-.04*u],[x+d*u*.197,y-.062*u]]
        :[point,[cx-d*u*.062,y-.203*u],[x+d*u*.11,y-.023*u],[x+d*u*.161,y+.045*u],[x+d*u*.203,y+.1*u],[x+d*u*.102,y+.053*u],[x+d*u*.105,y+.193*u]];
      sewing(g,f,u,t,head,tail,power*focus*loop*.91,.95);
      const foot=[[cx,y+u*.239],[cx-d*u*.086,y+u*.277],[x+d*.085*u,y+.207*u],[x,y+.249*u]];
      sewing(g,foot,u,t,1,0,power*focus*(.41+.2*sin(t*.7+d)),.51);
    }
  }
  function candlePair(g,w,h,t,focus,options){
    const u=min(h,w/1.54),{flame,wind,proximity,quiet,bottle}=options;
    const visibility=ease(focus,.39,1);
    if(!visibility)return;
    for(let i=0;i<2;i++){
      const dir=i?1:-1;
      const x=w*.5+dir*u*.283,base=h*.485+u*.244;
      const size=u*(i?.257:.308);
      const power=flame[i]*ease(focus,.54+i*.12,.97);
      g.save();g.globalAlpha=visibility;
      g.save();g.translate(x,base);g.scale(1,.13);
      shine(g,0,0,size*.64,power*.51,'255,156,76');g.restore();
      shine(g,x,base-size*.91,size*.62,power*(.14+.20*proximity[i]));
      chamberLight(g,x,base,size,quiet?0:t+i*.67,power,wind*(.54+proximity[i]));
      const glimmer=quiet?.5:.55+.17*sin(t*4.13+i)+.08*cos(t*6.311+i);
      g.globalAlpha*=power*(.65+proximity[i]*.35)*bottle;
      shine(g,w*.5+dir*u*.116,h*.547,u*.161,.16*glimmer);
      g.restore()
    }
  }
  function draw(g,w,h,options){
    const {time,film,focus=0,seat=focus,chosen=-1,bottle=0,hover=-1,quiet=false,items}=options;
    const t=film?filmTime(time):time;
    const u=min(h,w/1.54),P=camera(w,h,t,focus),targets=[];
    const hostSeat=P(...xyz(PI,.785,.088));
    const settled=film&&t>=cue.release?camera(w,h,cue.end,0):null;
    const departure=film&&t>=cue.bell&&t<cue.release+1.57?camera(w,h,min(t,cue.bell+1.72),0):null;
    const stepIn=ease(t,1.51,3.77),latch=portal(w,h,min(t,1.51));
    const remove=ease(t,cue.portrait-.86,cue.portrait)*(1-ease(t,cue.release+.73,cue.end));
    const head={x:mix(latch.x,hostSeat.x,stepIn),y:mix(latch.y,hostSeat.y,stepIn)+u*.044*remove,width:mix(latch.r*.96,hostSeat.k*.476,stepIn)};
    const raised=toastAt(t);
    g.save();g.fillStyle='#070201';g.fillRect(0,0,w,h);
    if(film&&t<1.45){
      const door=portal(w,h,t);shine(g,door.x,door.y,door.r*2.32,.65);
    }
    if(!film||t>=1.45){
      const moon=salon(g,w,h,t,P);
      P.flower=table(g,w,h,P,t,shine,!film);
      // Restrict the amber pool of light to the table. The wall bays fade out.
      const pool=g.createRadialGradient(w*.5,h*.494,.07*u,w*.5,h*.494,.975*u);
      pool.addColorStop(0,'rgba(9,2,0,.065)');pool.addColorStop(.58,'rgba(6,1,0,.16)');
      pool.addColorStop(1,'rgba(2,0,0,.69)');
      g.fillStyle=pool;g.fillRect(0,0,w,h);
      const soft=(film?ease(t,3.51,3.92)*(1-ease(t,cue.bell+.11,cue.bell+.5)):focus);
      if(soft>0){
        g.fillStyle='rgba(5,1,0,'+(.113*soft)+')';g.fillRect(0,0,w,h);
        g.save();g.translate(w*.5,h*.56);g.scale(1.25,.79);
        shine(g,0,0,u*.51,.97*soft,'4,1,0');
        shine(g,0,0,u*.485,.93*soft,'4,1,0');g.restore();
      }
      const dark=film?.34*ease(t,cue.bell+.02,cue.bell+.61)*(1-ease(t,cue.bell+2.13,cue.bell+2.84)):.30*focus;
      if(dark){g.fillStyle='rgba(4,1,0,'+dark+')';g.fillRect(0,0,w,h)}
      const batch=[];
      if(film&&t<cue.end-1.36){
        const coast=ease(t,cue.end-2.18,cue.end-1.36);
        for(const side of [-1,1]){
          const p=P(side*mix(.315,.428,P.close),0,-.736);
          batch.push([p.z,()=>portraitCandle(g,p,side,t,u,coast,head)]);
        }
      }
      if(film&&t>cue.spread){
        plumeScreen(g,head,t);
        const open=ease(t,cue.spread,cue.spread+1.13)*(1-ease(t,cue.end-2.12,cue.end-1.01));
        collectorArch(g,head.x,head.y,head.width,open,t)
      }
      if(!film&&focus>0){
        candlePair(g,w,h,t,focus,options);
        if(!quiet){
          // Carry the seat's two ribbons into the candlelight before the
          // filaments cast by the wicks take over the contour of the glass.
          if(chosen>=0&&bottle<.34&&!options.recast){
            const origin=P(...xyz(angles[ids.indexOf(chosen)],.785,.088));
            const px=mix(origin.x,w*.5,seat),py=mix(origin.y,h*.485,seat);
            for(const side of [-1,1]){
              const d=u*side,reach=ease(seat,.2,1);
              const wickY=h*.485-u*(side>0?.006:.056);
              const sx=px+d*.141,sy=py+.028*u;
              const loop=[[sx,sy],[sx+d*.107,sy+u*.114],
                [sx+d*.23,sy-.143*u],[w*.5+d*.283,wickY]];
              sewing(g,loop,u,t,reach,ease(bottle,.02,.34),.87*options.flame[side>0?1:0],1.23,colors[chosen])
            }
          }
          const returning=options.recast?.to===0;
          joining(g,w,h,t,returning?1-bottle:bottle,focus,options.flame,options.wind,returning)
        }
      }
      const lights=!film&&!quiet&&focus<.66?afterMidnight(g,w,h,t,P,options,moon):null;
      if(!film||t>=3.71)sash(g,head,w,h,t,P,options);
      if(!film||t>=3.91)spool(g,t,w,h,P,head,quiet);
      if(film)distribute(g,t,w,h,P,head);
      for(let j=0;j<7;j++){
        const i=ids[j],a=angles[j],host=i===6,active=i===chosen;
        const p=P(...xyz(a,.785,.088)),base=P(...xyz(a,.785,0));
        const restW=p.k*(host?.476:.359),aspect=faces[i].height/faces[i].width;
        targets[i]={x:p.x,y:p.y,width:restW,height:restW*aspect};
        if(film&&!host&&t<4.39){
          const gp=P(...xyz(a,.493,0));
          batch.push([gp.z,()=>{
            g.save();g.globalAlpha=.47*(1-ease(t,3.7,4.39));
            glass(g,gp,gp.k*.116,t,.1);g.restore()
          }]);
        }
        if(film&&host&&t<cue.reform)continue;
        const n=order.indexOf(i);
        const delta=film&&!host?guestAge(t,n):0;
        const rotation=.056*sin(a);
        if(film&&!host&&t>=cue.bell){
          if(departure){
            const slot=departure(...xyz(a,.785,.088));
            openingFeather(g,i,n,head,t,u,slot,rotation,1-.66*raised);
          }
          if(settled){
            const slot=settled(...xyz(a,.785,.088));
            const phase=returnToSeat(g,i,n,head,t,u,slot,rotation);
            if(phase>0)batch.push([slot.z,()=>seatEnamel(g,i,slot,rotation,phase,1)]);
          }
          continue
        }
        const ink=!film?1:host?clamp((t-cue.reform)/(cue.portrait-cue.reform)):clamp(delta/4.83);
        if(ink<=0)continue;
        const [cx,cy,lift]=(!film||host)?[p.x,p.y,0]:loom(w,h,P,n,delta,p);
        const place=1-lift;
        const solo=active?seat:0;
        const px=cx,py=cy;
        const X=mix(px,w*.5,solo),Y=mix(py,h*.485,solo)+(host?u*.044*remove:0);
        const W=mix(mix(initialWidth(u,n,aspect),restW,place),u*.488,solo);
        const mood=film?1-.36*raised:hover>=0&&hover!==i?.76:1;
        const alpha=mood*(1-.94*focus*(active?1-solo:1));
        if(alpha<=0)continue;
        batch.push([active&&focus>0?5:(place<1?3-place:p.z),()=>{
          g.save();g.globalAlpha=alpha;
          // The lacquer can only reflect enamel that has already formed.
          if(film)g.globalAlpha*=ease(ink,.52,1);
          g.save();g.translate(base.x,base.y);g.scale(1,.16);
          shine(g,0,0,restW*.74,.79*place,'0,0,0');g.restore();
          if(focus<1&&place>.17){
            g.save();g.translate(base.x,base.y);g.scale(1,-.27);
            g.globalCompositeOperation='screen';g.globalAlpha*=.12*(1-focus)*place;
            g.drawImage(faces[i],-restW/2,-restW*aspect*.26,restW,restW*aspect);g.restore()
          }
          shine(g,X,Y,W*.85,(.62+.37*(1-place))*min(1,ink*3),'6,2,5');
          shine(g,X,Y,W*.74,hover===i?.27:.069);
          g.globalAlpha=alpha;
          if(lights)signature(g,i,X,Y,W,W*aspect,lights[i].life,t,lights[i].beam);
          if(active&&options.recast?.to===0)targets.focusMask={x:X,y:Y,width:W*.92,height:W*aspect};
          if(active&&bottle>0){
            const item=items[i],H=u*.485;
            targets.bottle={x:X,y:Y,width:H*(item.r-item.l)/(item.b-item.t),height:H};
            g.save();g.translate(X,Y+H*.48);g.scale(1,.096);
            shine(g,0,0,W*.67,.48*bottle);g.restore();
            const change=options.swap;
            if(change){
              const {id,phase,direction}=change;
              const old=items[id],q=ease(phase,.06,.93),dx=u*.052*direction;
              g.save();
              g.globalAlpha*=1-ease(phase,.035,.58);
              bottleMetamorph(g,id,faces[id],old.img,old,X-dx*q,Y,W,H,change.material);
              g.restore();
              g.save();g.globalAlpha*=ease(phase,.22,.91);
              bottleMetamorph(g,i,faces[i],item.img,item,X+dx*(1-q),Y,W,H,1);
              g.restore();
              const a=direction*H;
              sewing(g,[[X+a*.53,Y+H*.36],[X+a*.42,Y-H*.03],[X-a*.29,Y+H*.1],[X-a*.53,Y-H*.31]],u,t,
                ease(phase,0,.69),ease(phase,.32,1),.87*sin(PI*phase),.79,colors[i]);
            }else bottleMetamorph(g,i,faces[i],item.img,item,X,Y,W,H,bottle);
          }else{
            g.translate(X,Y);g.rotate((host?0:rotation*place)*(1-focus));
            if(ink<1)cut(g,i,0,0,W,ink,t,false);
            else{
              if(i!==5||quiet||(hover!==i&&!active))g.drawImage(faces[i],-W*.5,-W*aspect*.5,W,W*aspect);
              if(host&&film&&t>cue.crowned&&t<cue.release){
                const shimmer=ease(t,cue.crowned,cue.release);
                const bright=sin(PI*shimmer);
                for(const d of [-1,1]){
                  const path=[[0,.03*W],[d*.089*W,-.248*W],[d*.311*W,.094*W],[d*.469*W,-.151*W]];
                  sewing(g,path,W,t,ease(shimmer,0,.79),ease(shimmer,.33,1),.87*bright,.49)
                }
                shine(g,0,-.079*W,.134*W,.34*bright);
              }
              if(!quiet&&(hover===i||active)){
                g.globalAlpha*=(i===5?1:.24)*(active?1-bottle:1);
                cut(g,i,0,0,W,1,t,true);
              }
            }
          }
          g.restore()
        }])
      }
      batch.sort((a,b)=>a[0]-b[0]).forEach(o=>o[1]());
      if(film&&t>cue.raise&&t<cue.seated)toast(g,w,h,P,t);
      if(film)lastGlass(g,P,t,u);

    }
    if(film){
      if(t<3.71){entrance(g,w,h,t);sash(g,head,w,h,t,P,options)}
      if(t<4.47){
        const peel=ease(t,3.76,4.29);
        g.save();g.globalAlpha=1-ease(t,3.94,4.47);
        shine(g,head.x,head.y,head.width*.72,.75*(1-peel),'14,5,5');
        const body=t<1.51?clamp((t-.4)/1.11):1-.52*peel;
        if(body<1)cut(g,6,head.x,head.y,head.width,body,t,false);
        else{
          const height=head.width*faces[6].height/faces[6].width;
          g.drawImage(faces[6],head.x-head.width*.5,head.y-height*.5,head.width,height)
        }
        g.restore()
      }

      if(t<3.91)spool(g,t,w,h,P,head,false);
    }
    g.restore();return targets;
  }
  return {ready:prepared,faces,draw};
}
