// The long exposure. The sun, cast shadows, day colours, and windows all
// depend on the same hour angle. Screen units are 1/1000 of the short side.
function makeObservatory({c,art,rand,under,line,bead,orbit,stamp,gleam,moon,lunarPose,moonInSky,ease,mix,clamp}){
  const {PI,cos,sin,min,max}=Math;
  const stars=Array.from({length:530},()=>[rand(),rand()*2*PI,rand()**3,rand(),rand()]);
  const clouds=Array.from({length:69},()=>[rand(),rand(),rand(),rand(),rand()]);
  const ridges=Array.from({length:4},(_,k)=>{
    const edge=new Path2D(),shade=new Path2D();
    let y=0;
    for(let x=-1024;x<=3072;x+=3){
      y=y*.81+rand()*8-4;
      const tooth=y+4*sin(x*.142+k)+9*sin(x*.049+k*4)+17*cos(x*.029+k);
      const height=54*sin(.012*x+k*2)+46*sin(.019*x+4*k)+tooth;
      edge.lineTo(x,height);
      if(rand()<.62){
        shade.moveTo(x,height+3);shade.lineTo(x-61*rand(),height+rand()*148);
      }
    }
    edge.lineTo(3072,3000);edge.lineTo(-1024,3000);edge.closePath();
    return {edge,shade};
  });
  const color=(a,b,t)=>'rgb('+a.map((v,i)=>Math.round(mix(v,b[i],t))).join(',')+')';
  // The prologue takes the first exposure's paths and transforms, then
  // releases them. Recording the paths doesn't change the drawing itself.
  let guides;
  // Use the slit of the dome as a bearing for the moving brass refractor.
  function building(t,day,hour,night){
    const pos=ease(t,0,1.52)*.35+hour*.65;
    under(4,-105,-1.18+pos*.89,1,1,()=>{
      c.fillStyle='#081329';c.fillRect(-10,-199,20,175);
      c.fillStyle='#aa8659';c.fillRect(-8,-200,3,177);
      for(const y of [-206,-197,-176,-128,-96]){
        c.fillStyle='#091226';c.fillRect(-14,y,28,7);
        c.fillStyle='#e2c08b';c.fillRect(-14,y,27,1.5);
      }
      // The same shallow ellipse ends the line drawing and caps the
      // objective. The moving reflection stays on the glass and tube.
      c.beginPath();c.ellipse(0,-208,12,2,0,0,2*PI);
      c.fillStyle='#395365';c.fill();
      c.lineWidth=.68;c.strokeStyle='#bc985e';c.stroke();
      const glint=ease(t,0,.69);
      const x=-8+16*glint;
      const glass=c.createLinearGradient(x-8,0,x+8,0);
      glass.addColorStop(0,'#ffe0a300');glass.addColorStop(.5,'#ffebc4');
      glass.addColorStop(1,'#ffe0a300');
      line(new Path2D('M-12 -208 Q0 -212 12 -208'),glass,.92);
      if(t<1.12){
        const slide=ease(t,.09,1.12);
        const y=-201+113*slide;
        const reflection=c.createLinearGradient(0,y-31,0,y+13);
        reflection.addColorStop(0,'#eabf7000');
        reflection.addColorStop(.73,'#ffe2a5');
        reflection.addColorStop(1,'#ffe1a100');
        c.save();c.globalAlpha*=1-ease(t,.71,1.12);
        c.fillStyle=reflection;c.fillRect(-7.6,-199,1.45,103);
        c.restore();
      }
    });
    stamp(art.tower,0,0,540);
    // One crescent of light travels from the east wall to the west.
    c.save();
    const facade=new Path2D('M-104 188 L-104 -89 A104 104 0 0 1 104 -89 L104 188Z');
    c.clip(facade);
    const x=-134+268*hour;
    const gold=c.createLinearGradient(x-127,0,x+127,0);
    gold.addColorStop(0,'#040e2200');gold.addColorStop(.52,'#ffca72cc');gold.addColorStop(1,'#17203200');
    c.globalAlpha*=day*.76;c.globalCompositeOperation='lighter';
    c.fillStyle=gold;c.fillRect(-110,-194,220,325);
    c.restore();
    c.save();c.globalAlpha*=.78-.67*day;
    c.fillStyle='#02081a90';c.fill(facade);c.restore();
    const sweep=ease(t,.746,1.255);
    if(t<1.83)under(0,0,0,1,1-ease(t,1.22,1.83),()=>{
      const track=new Path2D();track.arc(0,-89,103,PI,PI+PI*sweep);
      line(track,'#ffdd95',2.6);
      gleam(-103*cos(PI*sweep),-89-103*sin(PI*sweep),.6,PI*sweep-PI/2,sweep);
    });
    for(let j=0;j<13;j++){
      const a=(j-6)*.242,lamp=night*(.79*(1-ease(t,.92+.035*j,1.16+.035*j))+ease(t,2.72+.029*(12-j),2.83+.029*(12-j)));
      if(!lamp||j===2||j===9)continue;
      under(sin(a)*100,-6,0,1,lamp,()=>{
        c.scale(cos(a),1);
        c.fillStyle=j%3?'#f2c27c':'#be8156';
        c.fillRect(-5,-47,10,7);
        c.fillRect(-5,1.5,4,36);c.fillRect(1,1.5,4,36);
        if(j%4===0)gleam(1,12,.51,0,.85);
      });
    }
    // Arched viaduct and its moving, foreshortened shadows.
    c.fillStyle='#050d1d';c.fillRect(-2600,72,5200,18);
    line(new Path2D('M-2600 71 H2600'),'#e6be7c',1.6);
    line(new Path2D('M-2600 83 H2600'),'#7f775e',.9);
    const opening=new Path2D('M-65 89 H65 V360 H51 V166 A51 51 0 0 0 -51 166 V360 H-65Z');
    for(let j=-18;j<=18;j++)under(j*130,0,0,1,1,()=>{
      c.fillStyle='#081120';c.fill(opening);
      line(new Path2D('M-50 287 V165 A50 50 0 0 1 50 165 V284'),'#b19167',1);
      c.save();c.clip(opening);
      c.fillStyle='#cd9554';c.globalAlpha*=day*.71;
      c.beginPath();c.moveTo(0,86);c.lineTo(430*(.5-hour)-76,319);
      c.lineTo(430*(.5-hour)+100,319);c.lineTo(81,86);c.fill();c.restore();
      for(let n=-2;n<=2;n++){
        c.fillStyle='#111724';c.fillRect(n*26,56,2,15);
      }
      c.fillRect(-65,55,131,1.6);
    });
  }

  // Faint stars form one uneven band behind the exposed trails. Use an
  // independent seed to leave the mountain profiles and the clouds intact.
  let starField;
  function distantStars(radius){
    if(starField?.radius===radius)return starField;
    let seed=71594;
    const next=()=>(seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296;
    const dust=Array.from({length:6},()=>new Path2D());
    for(let i=0;i<3700;i++){
      const x=(next()*2-1)*radius;
      const breadth=74+166*(.5+.5*sin(.006*x+1.3));
      const y=i%4?-.19*x-96+39*cos(x*.008)+breadth*(next()+next()+next()-1.5)
        :(next()*2-1)*radius;
      const k=Math.floor(next()*6),size=.39+.61*next()**3+.065*k;
      dust[k].rect(x,y,size,size);
    }
    // Related stars leave fine parallel streaks, each at a different
    // distance from the same celestial pole. Keep clear dark intervals.
    const streaks=Array.from({length:4},()=>new Path2D());
    for(let i=0;i<1170;i++){
      const r=23+next()*(radius-23),a=2*PI*next();
      const p=streaks[i%4],span=.022+.346*next()**2;
      p.moveTo(r*cos(a),r*sin(a));p.arc(0,0,r,a,a+span);
      if(i%9===0){
        const R=r+1.68+next()*2.3;
        p.moveTo(R*cos(a),R*sin(a));p.arc(0,0,R,a,a+span*.69);
      }
    }
    starField={radius,dust,streaks};
    return starField;
  }
  function trails(t,w,h,arrival,alpha){
    if(alpha<.01)return;
    const arc=1.53*ease(t,-.26,2.02)+1.27*ease(t,2.54,4.92);
    const exposure=.31+.63*ease(t,0,1.68)+.72*ease(t,2.6,4.04);
    const r=max(w,h)*.82,field=distantStars(r);
    const cx=.41*w,cy=h*.269+(1-arrival)*h*.036;
    under(cx,cy,0,1,alpha,()=>{
      c.globalCompositeOperation='lighter';
      if(guides)guides.sky=c.getTransform();
      c.save();c.rotate(arc*.94);
      for(let j=0;j<field.dust.length;j++){
        c.globalAlpha=alpha*(.17+.056*j)*(.91+.09*cos(t*3.1+j*2.3));
        c.fillStyle=j===3?'#f4c792':j%2?'#cbe2f2':'#8daed0';
        c.fill(field.dust[j]);
      }
      for(let j=0;j<field.streaks.length;j++){
        c.globalAlpha=alpha*(.053+.034*j);
        line(field.streaks[j],j===2?'#f0bf84':'#a5c6e6',.39+.092*j);
      }
      c.restore();
      // Bright stars draw a long, tapered exposure. Additive passes
      // share the same leading point, so the glow follows the head.
      for(let j=0;j<stars.length;j++){
        const [d,a,b,v,u]=stars[j],R=(.038+.96*d)*r;
        const bright=j%8===0;
        const end=a+arc*.94;
        const length=bright?(.69+.74*u)*(.82+.39*exposure):exposure*(.044+.62*u);
        const x=cos(end)*R,y=sin(end)*R;
        // Cull only when even the swept tail stays outside the frame.
        const reach=R*length+28;
        if(x+reach<-cx||x-reach>w-cx||y+reach<-cy||y-reach>.58*h)continue;
        if(guides)guides.stars.push({R,end,length,b,v,u,bright});
        const tint=bright?(j%3?'#cce2fa':'#ffd48f'):j%7?'#c0d4de':'#f6cb81';
        if(bright){
          const power=.67+.27*v+.14*sin(t*4.7+a*6);
          for(let n=0;n<5;n++){
            c.globalAlpha=alpha*power*(.052+.039*n);
            c.beginPath();c.arc(0,0,R,end-length*(1-n*.21),end);
            c.lineWidth=.37+n*.145+.25*b;c.strokeStyle=tint;c.stroke();
          }
          // A short filament stays tangent to the orbit right up to
          // the star. No flare sprite crosses the neighbouring arcs.
          c.globalAlpha=alpha*power*.38;
          c.beginPath();c.arc(0,0,R,end-length*.094,end);
          c.lineWidth=.73+.27*v;c.strokeStyle=tint;c.stroke();
          c.globalAlpha=alpha*min(.87,power);
          bead(x,y,.61+.58*v,tint);
        }else{
          c.globalAlpha=alpha*(.078+.44*b);
          c.beginPath();c.arc(0,0,R,end-length,end);
          c.lineWidth=.41+b*.83;c.strokeStyle=tint;c.stroke();
          c.globalAlpha=alpha*(.39+b*.48);
          bead(x,y,.39+.71*b,tint);
        }
      }
    });
  }

  function vault(t,w,h,arrival,day,hour){
    const noon=sin(PI*hour);
    const x=w*(.21+hour*.67),y=h*(.706-.50*noon);
    const start=.72+.28*ease(t,0,1.48);
    // The colour travels with the horizon in three impressions.
    const sky=c.createLinearGradient(0,0,0,h*.84);
    sky.addColorStop(0,color([3,11,28],[22,70,89],noon));
    sky.addColorStop(.55,color([48,61,76],[90,145,146],noon));
    sky.addColorStop(.87,color([227,132,75],[239,216,167],noon));
    sky.addColorStop(1,'#f2bf79');
    c.save();c.globalAlpha=day;
    c.fillStyle=sky;c.fillRect(0,0,w,h);
    if(day>.005){
      const flare=c.createRadialGradient(x,y,39,x,y,h*.39);
      flare.addColorStop(0,'#ffe29cd4');flare.addColorStop(.4,'#fdb66155');flare.addColorStop(1,'#e1794600');
      c.fillStyle=flare;c.fillRect(0,0,w,h);
      bead(x,y,64,'#fff0bb');
      orbit(x,y,73,73,0,'#fdf1b7b2',1.5);
    }
    c.restore();
    if(t<1.86){
      // A narrow atmospheric wash lifts the brass silhouette from night.
      const wash=c.createRadialGradient(.51*w,h*.52,74,.51*w,h*.52,.63*h);
      wash.addColorStop(0,'#85b4bb91');wash.addColorStop(.39,'#2a728a64');wash.addColorStop(1,'#06335900');
      c.save();c.globalAlpha=1-ease(t,.98,1.86);c.fillStyle=wash;c.fillRect(0,0,w,h);c.restore();
    }
    trails(t,w,h,arrival,(1-day)*start);
    const lunar=lunarPose(t),moonRise=lunar.rise;
    if(moonRise>0){
      // A faint photographic trace of the previous nights.
      for(let j=1;j<=3;j++){
        const offset=.184*j,u=moonRise-offset;
        if(u<=0)continue;
        under(w*(.82-.382*u),h*(.717-.423*sin(u*1.73)),0,1,
          .16*(1-u)*ease(u,0,.16)*(1-ease(t,3.8,4.22)),()=>{
          moon(0,0,79,-cos(PI*u),false);
        });
      }
      if(t<4.19)moonInSky(t,lunar);
    }
    // Parallel torn edges leave clear pools of sky between cloud banks.
    under(0,h*(1-arrival)*.029,0,1,start,()=>{
      if(guides)guides.bank=c.getTransform();
      for(let j=0;j<clouds.length;j++){
        const [a,b,v,k,g]=clouds[j];
        const X=((a+t*(.058+.086*v))%1*1.7-.39)*w;
        const Y=(.386+.332*b)*h,L=(.11+.23*k)*w;
        const path=new Path2D();
        path.moveTo(X,Y);path.lineTo(X+L*.4,Y-2-9*g);
        path.lineTo(X+L*.59,Y-2-g*6);path.lineTo(X+L,Y-3);
        path.lineTo(X+.26*L,Y+v*6);path.closePath();
        if(guides)guides.clouds.push({path,L,k,v});
        c.fillStyle=j%3?'#f0cc99':'#193446';
        c.globalAlpha=start*(.07+day*.37)*(.24+.76*v);c.fill(path);
      }
    });
    // A low band of copper turns to blue in the shadow of the ridge.
    c.save();c.globalAlpha=start*(.49+.51*day);
    const band=c.createLinearGradient(0,h*.47,0,h*.83);
    band.addColorStop(0,'#b98d5d00');band.addColorStop(.78,color([54,90,122],[215,146,76],ease(t,.87,1.52)*(1-ease(t,2.83,3.26))));
    band.addColorStop(1,'#08132300');c.fillStyle=band;
    c.fillRect(0,h*.46,w,h*.46);c.restore();
  }

  return (t,w,h,firstExposure)=>{
    guides=firstExposure;
    const arrival=ease(t,-.12,1.64),hour=ease(t,1.54,3.03);
    const day=ease(t,1.48,1.97)*(1-ease(t,2.61,3.16));
    const night=1-day;
    const move=ease(t,3.93,4.9);
    const drift=.267*(1-arrival)-.13*move;
    vault(t,w,h,arrival,day,hour);
    const zoom=min(1.45,h/971)*(1+.48*(1-arrival)+.39*move);
    const ox=.311*w+drift*w,oy=.663*h+(1-arrival)*h*.027+move*h*.18;
    under(ox,oy,0,1,1,()=>{
      for(let k=0;k<4;k++){
        if(k===2)under(0,0,0,zoom,1,()=>building(t,day,hour,night));
        const ratio=max(1,w/1600);
        const x=-ox-w*.12+drift*w*(.26+.56*k);
        const y=[-.006,.079,.236,.326][k]*h+(k>=2?91*(1-arrival):0);
        under(x,y,0,1,1,()=>{
          c.scale(ratio*1.24,1+.14*k);
          const {edge,shade}=ridges[k];
          if(guides)guides.ridges.push({edge,shade,pose:c.getTransform()});
          c.fillStyle=color([[33,53,73],[18,38,56],[10,21,38],[3,9,23]][k],
                            [[131,146,135],[73,109,111],[22,53,65],[10,27,42]][k],day);
          c.fill(edge);line(edge,'#cea77199',.82);
          c.clip(edge);line(shade,k===0?'#ead2ab61':'#71949548',.76);
        });
      }
    });
    guides=null;
  };
}
