// One continuous stroke runs in from the sky and hands off to the
// astronomer's instrument. Coordinates belong to the original tower plate.
// No second camera: the film supplies the transform used by the first frame.
function makeObservatoryDrawing({c,ease,gleam}){
  const {PI,abs,sin,cos,min}=Math;
  const paths=[];
  function pen(d,begin,end,width,ink,tip=0,drift=false){
    // Use length rather than point count for an even speed on curves.
    const arc=document.createElementNS('http://www.w3.org/2000/svg','path');
    arc.setAttribute('d',d);
    const length=arc.getTotalLength();
    paths.push({p:new Path2D(d),arc,length,begin,end,width,ink,tip,drift});
  }
  const silk='#d4a266',light='#ffe7b6',brass='#ad8051';
  // Two crossed bundles comb out into the roof rim and bridge parapet.
  for(const side of [-1,1]){
    const offset=side<0?0:.029;
    for(let i=-4;i<=4;i++){
      const n=i*side;
      const roof='M'+(side*1510)+' '+(-487+i*36)+
        ' C'+(side*769)+' '+(-565-i*21)+' '+(side*548)+' '+(117+i*35)+' '+(side*353)+' '+(-67-i*10)+
        ' C'+(side*206)+' '+(10+i*9)+' '+(side*103)+' '+(-23+i*3)+' '+(side*103)+' -89';
      pen(roof,-.32+offset-.049*(i+4),.218+offset+i*.009,i===0?1.1:.51,
        i===0?light:i%2?'#f7cc86a8':'#cf955991',i===0?.35:0,true);
      if(i%2===0){
        const arch='M'+(-side*1490)+' '+(236+n*34)+
          ' C'+(-side*775)+' '+(-92+n*39)+' '+(-side*601)+' '+(174-n*28)+' '+(-side*340)+' 89'+
          ' S'+(-side*167)+' 71 0 71';
        pen(arch,-.56+offset+i*.042,.31+offset+i*.01,i?.48:.98,i?'#f9cd847e':light,i?0:.32,true);
      }
    }
    const flag=side<0?1:0;
    pen('M'+(side*103)+' -89 A103 103 0 0 '+flag+' 0 -192',.208+offset,.482+offset,1.38,light,.33);
    pen('M'+(side*104)+' -89 V59',.217+offset,.49+offset,1.05,silk);
    pen('M'+(side*104)+' 0 H'+(side*244)+' L'+(side*193)+' -47 L'+(side*137)+' -4',
      .39+offset,.672+offset,1.06,light,.18);
    pen('M'+(side*192)+' -45 V-73',.612+offset,.74,.78,silk);
    for(let j=0;j<10;j++){
      const x=side*(113+12*j);
      pen('M'+x+' 5 V53',.426+.013*j,.594+.013*j,.56,brass);
    }
    for(let j=1;j<=8;j++){
      const x=side*103*sin(j*PI/18);
      pen('M'+x+' -89 A'+abs(x)+' 103 0 0 '+flag+' 0 -192',
        .218+(8-j)*.017+offset,.508+(8-j)*.019+offset,.75,j%3?silk:light);
    }
    for(const y of [-89,-82,-64,-37,-31,49,59])
      pen('M'+(113*side)+' '+y+' H0',.29+(y+90)*.0009,.555+(y+90)*.0009,
        y===-89?1.3:.68,y===-89?light:silk);
    for(let i=0;i<=12;i++){
      const x=side*i*130,k=.023*i;
      pen('M'+(x+side*50)+' 258 V165 A50 50 0 0 '+flag+' '+x+' 115',
        .32+k,.564+k,1.19,light,i%3?0:.18);
      pen('M'+x+' 115 A50 50 0 0 '+flag+' '+(x-side*50)+' 165 V257',
        .542+k,.717+k,.91,silk);
    }
    for(const y of [55,71,83])pen('M0 '+y+' H'+side*1700,.295+.0012*(y-55),.966,
      y===71?1.42:.71,y===71?light:silk,y===71?.38:.13);
  }
  // Window casements follow the foreshortening of the round tower.
  for(let i=-6;i<=6;i++){
    const x=100*sin(i*.242),d=7*cos(i*.242);
    pen('M'+(x-d)+' 42 V-9 A'+d+' 7 0 0 1 '+(x+d)+' -9 V42',
      .452+.013*abs(i),.677+.013*abs(i),.67,'#f6ce8d');
  }
  pen('M0 -89 V-239',.328,.63,.96,light);
  pen('M0 -201 A16 16 0 1 0 0 -233 A16 16 0 1 0 0 -201',.528,.733,.84,silk);
  pen('M-24 -217 H24 M-10 -217 L0 -227 L10 -217 L0 -208Z',.588,.764,.7,light);
  pen('M8 -193 Q24 -147 26 -90 H61 Q51 -171 23 -190',.491,.724,.86,silk);
  const tube=paths.length;
  // Trace the two sides in the same direction and finish on the rim.
  // The brass collars close just after each passing line.
  pen('M-10 -96 V-201',.556,.78,.96,light);
  pen('M10 -96 V-201',.574,.798,.83,silk);
  pen('M-6 -95 V-198',.597,.812,.54,'#eac48b');
  for(const y of [-128,-176,-197,-206]){
    const at=.626+(-y-128)*.00223;
    pen('M-14 '+y+' H14',at,at+.088,.83,light);
  }
  pen('M-12 -208 Q0 -212 12 -208',.81,.925,.89,light);
  pen('M12 -208 Q0 -204 -12 -208',.838,.952,.58,silk);
  function trace(item,t){
    const {p,arc,length,begin,end,width,ink,tip,drift}=item;
    if(t<=begin)return;
    // The traveller keeps moving through the join. The thin pen line
    // below it stays on the horizon while its long tail tapers away.
    const u=min(1,(t-begin)/(end-begin));
    const head=.41*u+.59*ease(u,0,1);
    const tail=drift?ease(t,begin+.32,end+.35):0;
    if(tail>=head)return;
    c.setLineDash([(head-tail)*length,length+8]);
    c.lineDashOffset=-tail*length;
    c.lineWidth=width;c.strokeStyle=ink;c.stroke(p);
    if(tip&&head<1){
      const distance=head*length;
      const a=arc.getPointAtLength(distance);
      const b=arc.getPointAtLength(distance+1.8);
      const reach=min((head-tail)*length,drift?236:124);
      c.save();
      c.globalAlpha*=ease(head,0,.08)*(1-ease(head,.84,1));
      for(let i=0;i<3;i++){
        const ledge=reach*(1-i*.37);
        c.setLineDash([ledge,length+8]);c.lineDashOffset=ledge-distance;
        c.lineWidth=width*(1.7-i*.37);c.strokeStyle=['#daa05252','#f6c47d9a','#fff4d1'][i];
        c.stroke(p);
      }
      gleam(a.x,a.y,tip,Math.atan2(b.y-a.y,b.x-a.x));
      c.restore();
    }
  }
  function sky(t,g,fade){
    c.save();c.setTransform(g.sky);
    c.globalCompositeOperation='lighter';
    // Each long exposure contracts to its original arc as the sky develops.
    // The leading point remains on exactly the same star throughout.
    for(let i=0;i<g.stars.length;i++){
      const {R,end,length,b,v,u,bright}=g.stars[i];
      const start=-.31+u*.55;
      const u1=ease(t,start,start+.6);
      if(!u1)continue;
      const tail=length+(i%9===0?.83:.266)*(.4+v)*(1-ease(t,.55,1));
      const a=end-tail+tail*u1;
      c.globalAlpha=fade*(.11+.59*b)*ease(u1,0,.16);
      c.strokeStyle=bright?'#ffdda2':i%6?'#bc8040':'#ffe1a0';
      c.lineWidth=(bright?.83:.42)+.74*b;
      c.beginPath();c.arc(0,0,R,end-tail,a);c.stroke();
      if(bright){
        c.globalAlpha=fade*(.28+.27*v)*u1;
        c.lineWidth=.83;c.strokeStyle='#ffdc94';
        c.beginPath();c.arc(0,0,R,a-.17*tail*u1,a);c.stroke();
      }
      c.globalAlpha=fade*(.42+.44*b);
      c.fillStyle=i%7?'#efbd71':'#ffe7b1';
      c.beginPath();c.arc(R*cos(a),R*sin(a),.44+b*.69,0,2*PI);c.fill();
    }
    c.restore();
    c.save();c.setTransform(g.bank);
    for(let j=0;j<g.clouds.length;j++){
      const {path,L,k,v}=g.clouds[j];
      const u=ease(t,-.065+.29*k,.39+.27*v);
      if(!u)continue;
      c.setLineDash([u*L*2.11,L*3]);
      c.globalAlpha=fade*(.18+.45*v);
      c.lineWidth=.52+.38*k;
      c.strokeStyle=j%3?'#c58d4a':'#ebb967';
      c.stroke(path);
    }
    c.restore();
  }
  function ridge(t,g,w,h,k,fade){
    const {edge,shade,pose}=g.ridges[k];
    const progress=ease(t,-.16+.091*k,.47+.084*k);
    if(!progress)return;
    // Extend a bright point along the actual contour, in alternating
    // directions. Keep the fill behind it to avoid a vertical wipe.
    c.save();
    const direction=k%2?-1:1;
    const scale=c.getTransform().a;
    const tip=((k%2?1-progress:progress)*w*scale-pose.e)/pose.a;
    const wake=tip-direction*163;
    c.setTransform(pose);
    const fill=c.createLinearGradient(wake,0,tip,0);
    fill.addColorStop(0,['#0e1928','#091425','#060f1d','#030913'][k]);
    fill.addColorStop(1,'#07102300');
    const glint=c.createLinearGradient(wake,0,tip,0);
    glint.addColorStop(0,['#a17b50','#c2955a','#dbab69','#edc581'][k]);
    glint.addColorStop(.91,'#f1bd6f');glint.addColorStop(.99,'#fff4cb');
    glint.addColorStop(1,'#ffdfa000');
    c.globalAlpha=fade;
    c.fillStyle=fill;
    c.fill(edge);
    c.lineJoin='round';c.lineCap='round';
    c.lineWidth=.56+.16*k;
    c.strokeStyle=glint;c.stroke(edge);
    c.clip(edge);c.globalAlpha=fade*(.19+k*.051);
    c.lineWidth=.38;c.strokeStyle=glint;c.stroke(shade);
    c.restore();
  }
  function maskTower(t,fade){
    // Keep the sky and distant terrain behind the emerging structure.
    c.save();c.globalAlpha=fade*ease(t,.08,.58);c.fillStyle='#061020';
    c.fill(new Path2D('M-104 76 V-89 A104 104 0 0 1 104 -89 V76Z'));
    for(const side of [-1,1]){
      c.save();c.scale(side,1);
      c.fill(new Path2D('M104 60 V-6 H137 L193 -47 L248 -4 H235 V60Z'));
      c.restore();
    }
    c.fillRect(-2600,71,5200,18);
    c.translate(4,-105);c.rotate(-1.18);c.fillRect(-10,-205,20,105);
    c.restore();
  }
  return (t,w,h,pose,g)=>{
    const fade=1-ease(t,.56,1);
    c.save();
    // Fade the ink wash off the unaltered opening frame. Lines stay at
    // their anchors until the underlying brass has caught up.
    const veil=1-ease(t,.498,1);
    c.globalAlpha=.966*veil;c.fillStyle='#030a18';c.fillRect(0,0,w,h);
    sky(t,g,fade);
    for(let k=0;k<2;k++)ridge(t,g,w,h,k,fade);
    c.save();c.setTransform(pose);
    maskTower(t,fade);
    c.globalAlpha=1-ease(t,.738,1);
    c.globalCompositeOperation='lighter';
    for(let i=0;i<tube;i++)trace(paths[i],t);
    c.translate(4,-105);c.rotate(-1.18);
    for(let i=tube;i<paths.length;i++)trace(paths[i],t);
    c.setLineDash([]);c.lineDashOffset=0;
    c.restore();
    for(let k=2;k<4;k++)ridge(t,g,w,h,k,fade);
    c.restore();
  };
}
