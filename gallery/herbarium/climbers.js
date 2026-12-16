/* Climbing stems for the passage through the glasshouse.
   Coordinates are fixed to the arch, independent of the specimen on the plinth. */
(()=>{
  const {jitter,bead}=window.RainBotany;
  const smooth=x=>x<0?0:x>1?1:x*x*(3-2*x);
  // Local door coordinates. The spring line is y=50 and the apex is (50,0).
  // Outer stems remain on the jamb. Each climbing runner on glass has a hinge.
  const routes=[
    ['frame',.00,19,[-17,170,-14,115,-7,83,-13,63,2,47,4,27,19,9,44,1,65,-11,90,-9]],
    ['frame',.05,23,[122,171,108,106,113,88,102,57,113,43,98,24,81,9,64,-2,36,-9,20,-19]],
    ['frame',.11,12,[-10,49,-4,47,-1,43,-7,28,11,9,35,-4,52,-4,75,5]],
    ['frame',.14,12,[111,53,111,48,108,40,92,19,89,9,72,2,54,1,33,-7,10,1]],
    ['frame',.08,16,[-22,165,0,119,-7,102,1,81,-9,60,-25,48,-36,26]],
    ['frame',.08,17,[122,155,104,113,113,85,99,66,109,48,132,34,154,6]],
    ['frame',.18,9,[-4,104,-14,66,-5,47,3,24,22,16,29,5,49,-1]],
    ['frame',.19,7,[109,52,115,36,101,29,92,32,88,20,72,6,52,-6]],
    ['west',.09,15,[-5,115,11,89,7,68,26,42,18,28,32,10,53,1]],
    ['west',.18,12,[-2,42,10,45,15,69,34,72,38,64,51,57]],
    ['west',.25,7,[1,99,23,78,18,60,26,39,46,31,51,14]],
    ['east',.07,16,[111,138,88,92,90,79,78,64,86,45,82,20,50,-2]],
    ['east',.15,11,[100,52,87,43,71,35,63,49,50,58]],
    ['east',.19,8,[101,95,88,76,85,55,69,42,60,23,51,21,48,8]]
  ];
  // Catmull-Rom segments keep a smooth tangent at each turn of a stem.
  function trace(nodes,w,h,seed){
    const points=[];
    const curve=(i,t,axis)=>{
      const at=k=>nodes[Math.max(0,Math.min(nodes.length-2,k*2))+axis];
      const a=at(i-1),b=at(i),c=at(i+1),d=at(i+2);
      return b+.5*t*((c-a)+t*((2*a-5*b+4*c-d)+(3*(b-c)+d-a)*t));
    };
    const span=Math.min(w,h);
    for(let i=0;i<nodes.length/2-1;i++){
      const steps=Math.ceil(Math.max(12,Math.hypot((nodes[2*i]-nodes[2*i+2])*w,(nodes[2*i+1]-nodes[2*i+3])*h)/540));
      for(let j=0;j<steps;j++){
        const f=j/steps,u=(i+f);
        const x=curve(i,f,0)*.01*w, y=curve(i,f,1)*.01*h;
        points.push([x+span*(Math.sin(7*u+seed)*.009+Math.cos(17*u)*.002),
                     y+span*(Math.sin(6*u+seed)*.01+Math.cos(23*u+seed)*.002)]);
      }
    }
    return points;
  }
  function stem(points,width,seed,start,duration){
    const path=points.map(([x,y],i)=>{
      const a=points[i-1]||points[0],b=points[i+1]||points[i];
      const angle=Math.atan2(b[1]-a[1],b[0]-a[0]);
      const radius=width*(.48+.08*Math.sin(i*.21)+.07*jitter(i+seed))*(1-.9*i/points.length);
      return {x,y,nx:-Math.sin(angle),ny:Math.cos(angle),r:radius,angle};
    });
    return {path,seed,start,duration,last:0,width};
  }
  function fork(parent,i,side,length,seed){
    const root=parent.path[i],points=[[root.x,root.y]];
    const n=jitter(seed), drift=Math.sin(seed)*1.3;
    // A searching shoot straightens, then hooks around a support.
    let a=root.angle+side*(.22+n*.68);
    for(let j=1;j<=65;j++){
      const [x,y]=points[j-1],v=j/65;
      a+=v>.57?side*(.09+.46*n)*v:Math.sin(v*12+seed)*.076+drift*.014;
      const reach=length/43*(1-.84*smooth((v-.5)/.5));
      points.push([x+Math.cos(a)*reach,y+Math.sin(a)*reach]);
    }
    return stem(points,root.r*(.32+.43*n),seed,parent.start+parent.duration*(i/parent.path.length),.24+n*.26);
  }
  // Paint only new growth. The plane retains its bark, shaded ridges and dew.
  function extend(c,branch,t){
    const {path,seed,start,duration,width}=branch;
    const last=Math.max(0,branch.last-11);
    const end=Math.min(path.length-1,Math.floor(path.length*(t-start)/duration));
    if(end<=branch.last)return;
    const broad=width>4;
    function strip(offset,scale,color){
      c.beginPath();
      for(let i=last;i<=end;i++){
        const p=path[i],r=p.r*(.1+.90*smooth((end-i)/11))*(offset+scale);
        c.lineTo(p.x+p.nx*r,p.y+p.ny*r);
      }
      for(let i=end;i>=last;i--){
        const p=path[i],r=p.r*(.1+.90*smooth((end-i)/11))*(offset-scale);
        c.lineTo(p.x+p.nx*r,p.y+p.ny*r);
      }
      c.fillStyle=color;c.fill();
    }
    const light=seed%2?-1:1;
    strip(0,1.02,broad?'#101b12':'#293616');
    strip(.31*light,.62,broad?'#384027':'#7a8236');
    strip(.68*light,.21,broad?'#74713b':'#c5b665');
    if(broad){
      strip(-.45*light,.08,'#5760359c');
      strip(.12*light,.11,'#202812cf');
      strip(.84*light,.07,'#e6cb7c');
    }
    for(let i=last;i<end;i++){
      const p=path[i],q=path[i+1];
      if(p.r<.95||i>end-6)continue;
      const n=jitter(i+seed);
      if(n<.08)bead(c,p.x+p.nx*p.r,p.y+p.ny*p.r+1,Math.min(3,p.r*.33));
      // A fine runner winds around the exposed face, disappearing behind it.
      if(!broad)continue;
      const twist=i*.17+.47*Math.sin(i*.29)+seed;
      if(Math.sin(twist)>-.23){
        const u=Math.cos(twist)*1.13,v=Math.cos(twist+.17)*1.13;
        c.beginPath();c.moveTo(p.x+p.nx*p.r*u,p.y+p.ny*p.r*u);
        c.lineTo(q.x+q.nx*q.r*v,q.y+q.ny*q.r*v);
        c.lineCap='round';c.strokeStyle='#121a10';c.lineWidth=p.r*.46;c.stroke();
        c.strokeStyle=n>.34?'#78813b':'#aaa456';c.lineWidth=p.r*.23;c.stroke();
      }
      if(p.r>2){
        c.fillStyle=n<.5?'#a9b05eaa':'#344926df';
        c.beginPath();c.arc(p.x+p.nx*p.r*light,p.y+p.ny*p.r*light,p.r*n*.4,0,Math.PI*2);c.fill();
      }
    }
    branch.last=end;
  }
  // Door-space anchors are projected through the same hinge and perspective as
  // the two glass panels. Runners span both panels until they reach breaking strain.
  const ties=[
    // left height, right height, slack, radius, growth delay, break angle (rad)
    [-.36,.35,.18,5.6,.04,.54],
    [.61,-.14,-.25,7.4,.15,.69],
    [.84,.28,.13,3.8,.24,.41],
    [-.18,-.49,.14,3.3,.1,.32],
    [.32,-.54,.18,4.7,.21,.61],
    [.04,.82,-.23,3.4,.18,.36],
    [.52,.06,-.18,9.7,.01,.79],
    [-.67,-.12,.19,2.9,.27,.47],
    [.87,.61,-.14,4,.09,.58]
  ];
  function hinge(angle,side,y,offset){
    const depth=1-offset;
    const scale=3.7/(3.7+depth*Math.sin(angle));
    return [side*(1-depth*Math.cos(angle))*scale,y*scale];
  }
  function runner(c,path,width,seed){
    if(path.length<2)return;
    const edge=path.map(([x,y],i)=>{
      const u=path[i-1]||path[i],v=path[i+1]||path[i];
      const a=Math.atan2(v[1]-u[1],v[0]-u[0]);
      const radius=width*(.88+.14*Math.sin(i*.52+seed)+.14*jitter(i+seed))*
        (.11+.89*smooth((path.length-i)/5)*smooth((i+1)/6));
      return [x,y,-Math.sin(a)*radius,Math.cos(a)*radius];
    });
    for(const [a,b,color] of [[-1,1,'#112018'],[-.91,.5,'#424825'],[-.75,-.34,'#777840'],[-.82,-.68,'#dfc36e'],[.08,.22,'#262b12']]){
      c.beginPath();
      for(const [x,y,dx,dy] of edge)c.lineTo(x+dx*a,y+dy*a);
      for(let i=edge.length-1;i>=0;i--){
        const [x,y,dx,dy]=edge[i];
        c.lineTo(x+dx*b,y+dy*b);
      }
      c.fillStyle=color;c.fill();
    }
  }
  function splinters(c,seed,elapsed,x,y){
    const f=elapsed/.39;
    if(f<0||f>=1)return;
    c.save();c.translate(x,y);c.globalAlpha*=1-f*f;
    for(let i=0;i<15;i++){
      const n=jitter(i+seed*37),a=jitter(i*17+seed)*6.283;
      const speed=(.17+.62*n)*(1-(1-f)**2);
      const px=Math.cos(a)*speed,py=Math.sin(a)*speed+.42*f*f;
      if(i%3===0){c.save();c.scale(.01,.01);bead(c,px*100,py*100,.5+n*.9);c.restore()}
      else{
        c.beginPath();c.moveTo(px,py);
        c.lineTo(px+.033*n*Math.cos(a+f*7),py+.019*n*Math.sin(a+f*7));
        c.strokeStyle=i%2?'#fff5b2':'#8f7b3d';c.lineWidth=.003+.004*n;c.stroke();
      }
    }
    c.restore();
  }
  window.RainBotany.tear=(c,x,y,r,t,angle)=>{
    if(t<2.62||t>4.78)return;
    c.save();c.translate(x,y);c.scale(r,r);c.lineCap='round';
    c.globalAlpha=1-smooth((t-4.37)/.38);
    ties.forEach(([left,right,bow,width,delay,limit],i)=>{
      const grown=smooth((t-2.62-delay)/.61);
      if(!grown)return;
      const offset=.73+.22*jitter(i+14);
      const a=hinge(angle,-1,left,offset),b=hinge(angle,1,right,offset);
      const taut=smooth(angle/limit);
      const cut=.39+jitter(i*3)*.22;
      // Invert smoothstep to get the time of the tear, even on a dropped frame.
      const fracture=3.62+1.23*(.5-Math.sin(Math.asin(1-2*limit/(104*Math.PI/180))/3));
      const elapsed=t-fracture;
      const kick=elapsed<0?0:1-Math.exp(-elapsed*10)*Math.cos(elapsed*27);
      const thickness=width/403*(1-.33*taut);
      for(const side of [-1,1]){
        const path=[],fiber=[];
        const span=(side===-1?cut:1-cut)*grown;
        for(let j=0;j<=36;j++){
          const u=j/36;
          const v=span*u*(1-.83*kick);
          const f=side===-1?v:1-v;
          const wave=Math.sin(Math.PI*f);
          const twist=(1-taut*.87)*wave;
          const whip=kick*u*u*.31*Math.sin(18*elapsed+5*u+i)*Math.exp(-elapsed*3);
          const px=a[0]+f*(b[0]-a[0])+twist*.042*Math.sin(f*13+i)+side*kick*.12*u;
          const py=a[1]+f*(b[1]-a[1])+twist*(bow+.037*Math.cos(f*19+i))+whip;
          path.push([px,py]);fiber.push([px+twist*.021*Math.cos(27*f),py+twist*.055*Math.sin(27*f+i)]);
        }
        runner(c,path,thickness,i);
        runner(c,fiber,thickness*.38,i+12);
      }
      if(elapsed>=0&&elapsed<.39){
        const l=hinge(limit,-1,left,offset),r=hinge(limit,1,right,offset);
        splinters(c,i,elapsed,l[0]+cut*(r[0]-l[0]),l[1]+cut*(r[1]-l[1]));
      }
    });
    c.restore();
  };
  // Rasterize into the three surfaces once, accumulating only new segments.
  // CSS perspective then carries the vines through the same hinges as the doors.
  window.RainBotany.climbGate=gate=>{
    const span=960;
    const surfaces={};
    for(const [key,x,y,w,h] of [
      ['frame',-.56,-.34,2.12,2.25],['west',0,0,.5,1.72],['east',.5,0,.5,1.72]
    ]){
      const canvas=document.createElement('canvas');
      canvas.width=Math.ceil(w*span);canvas.height=Math.ceil(h*span);
      const c=canvas.getContext('2d');
      if(key==='frame'){
        canvas.style.cssText='position:absolute;left:-56%;top:-34%;width:212%;height:225%;pointer-events:none';
        gate.querySelector('.keystone').before(canvas);
      }else{
        const door=gate.querySelector('.door.'+key);
        canvas.style.cssText='display:block;width:100%;height:71.91%;mask-image:linear-gradient(#000 80%,transparent)';
        door.append(canvas);
        if(key==='west'){c.translate(canvas.width,0);c.scale(-1,1)}
      }
      c.translate(-x*span,-y*span);
      surfaces[key]={c,branches:[]};
    }
    routes.forEach(([target,delay,width,nodes],i)=>{
      const {branches}=surfaces[target];
      const main=stem(trace(nodes,span,span,i),width,i,delay,.73+jitter(i)*.29);
      branches.push(main);
      for(let j=1;j<10;j++){
        const seed=i*17+j;
        const at=Math.floor(main.path.length*(j+jitter(seed)*.8)*.088);
        const length=(target==='frame'?1:.66)*span*(.06+.16*jitter(seed+47));
        const strand=fork(main,at,j%2?1:-1,length,seed);
        branches.push(strand);
        if(j%3===1)branches.push(fork(strand,17,-1,span*.063,seed+59));
      }
    });
    return time=>{
      for(const {c,branches} of Object.values(surfaces)){
        for(const branch of branches)extend(c,branch,time);
      }
    };
  };
})();
