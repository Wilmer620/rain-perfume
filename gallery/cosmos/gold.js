// Specular gold in the last exposure. Each current has a projected spine,
// a variable section and a set of fine striations moving along that section.
function makeGoldExposure({c,under,gleam,line,ease,rand}){
  const {sin,cos,min,max,hypot,PI,pow}=Math;
  // The cut angles are fixed across streams. Sample each sine wave
  // once per cross section, then rotate it for individual filaments.
  const angles=new Map();
  const drops=Array.from({length:430},()=>[rand(),rand(),rand(),rand(),rand()]);

  function bezier(a,b,c,d,t){
    const u=1-t;
    return a*u*u*u+3*b*u*u*t+3*c*u*t*t+d*t*t*t;
  }
  function route(s,end,other,back){
    const bend=other?31:-16;
    if(back){
      return [bezier(257,573,456,end,s),bezier(-279,-84,456+bend,341-bend,s)];
    }
    if(s<.55){
      const u=s/.55;
      return [bezier(-187,125,328,408,u),bezier(338,477,303,89+bend,u)];
    }
    const u=(s-.55)/.45;
    return [bezier(408,474,.79*end,end,u),bezier(89+bend,-86+bend,-427-3*bend,-249+bend,u)];
  }

  // Gold light and its reflection must never share the same brightest
  // point across the entire width. Offset the peaks along each contour.
  function metal(x0,y0,x1,y1,phase,dark){
    const g=c.createLinearGradient(x0,y0,x1,y1);
    const shades=dark?
      ['#341a08','#92551d','#daa14a','#804210','#492508','#b36b20','#efbd67','#71390f','#c58736']:
      ['#ca862e','#ffe5aa','#e7ae50','#b16a1d','#db9c3c','#fff1c0','#e9b451','#b87525','#f8d48c'];
    for(let i=0;i<shades.length;i++){
      const f=i/(shades.length-1);
      g.addColorStop(f+.068*sin(phase+5.4*f)*sin(PI*f),shades[i]);
    }
    return g;
  }
  function current(t,reach,other,back){
    const delay=(other?.118:0)+(back?0:.175);
    const open=ease(t,9.623+delay,10.626+delay);
    if(open<=0)return;
    // Ease at the crest, retaining 43% of the current even at its slowest.
    const bend=t-10.96;
    const phase=5.7072+4.92*bend*(1-.57*Math.exp(-Math.abs(bend)*3.7))+(other?2.17:0);
    const end=reach+159,steps=110;
    const points=[],breadth=(other?.77:1)*(back?.68:1);
    let previous=route(-.003,end,other,back);
    for(let i=0;i<=steps;i++){
      const s=open*i/steps;
      const [x,y]=route(s,end,other,back),[X,Y]=route(s+.003,end,other,back);
      const dx=X-previous[0],dy=Y-previous[1],length=hypot(dx,dy)||1;
      previous=[x,y];
      const nx=-dy/length,ny=dx/length;
      const ripple=sin(9.4*s-phase)*18+sin(18.7*s-phase*1.43)*6.4;
      const lip=.5+.5*cos(14*s-phase*1.2);
      const neck=.09+.91*ease(s,0,.23);
      const tip=1-ease(i/steps,.74,1)*(1-ease(open,.69,.99));
      const width=breadth*neck*tip*(5+42*lip*lip+11*sin(s*11-phase*.57)**2);
      const flow=ripple*neck+3.7*sin(34*s-phase*2.11);
      const fold=.13*sin(14*s-phase*1.18)+.081*cos(29*s-phase*2.17);
      const offset=ease(s,0,.21)*(1.16+.88*sin(s*12.4+phase*.92));
      const a=s*21-phase*1.46,b=s*33-phase*2.61;
      points.push({x:x+flow*nx,y:y+flow*ny,nx,ny,width,fold,offset,
        sa:sin(a)*.092,ca:cos(a)*.092,sb:sin(b)*.047,cb:cos(b)*.047});
    }
    function rail(q,j=0,lo=0,hi=steps){
      const p=new Path2D();
      if(!angles.has(j))angles.set(j,[cos(j*.53),sin(j*.53),cos(j*.31),sin(j*.31)]);
      const [u,v,m,n]=angles.get(j);
      for(let i=lo;i<=hi;i++){
        const {x,y,nx,ny,width,offset,sa,ca,sb,cb}=points[i];
        const curl=sa*u+ca*v+sb*m+cb*n;
        const off=width*(q+curl)+j*offset;
        p.lineTo(x+nx*off,y+ny*off);
      }
      return p;
    }
    const first=points[0],last=points[steps];
    const paint=(q,shadow)=>metal(first.x,first.y,last.x,last.y,phase+3.9*q,shadow);
    // Continuous skins, with the darkest reflection at the fold.
    const cuts=[-1,-.96,-.82,-.64,-.58,-.25,.19,.33,.38,.79,.91,1];
    for(let i=0;i<cuts.length-1;i++){
      const lo=cuts[i],hi=cuts[i+1],p=new Path2D();
      for(let k=0;k<=2*steps+1;k++){
        const index=k<=steps?k:2*steps+1-k;
        const {x,y,nx,ny,width,fold}=points[index];
        const fraction=k<=steps?lo:hi;
        const off=width*(fraction+fold*(1-fraction*fraction));
        p.lineTo(x+nx*off,y+ny*off);
      }
      p.closePath();
      c.fillStyle=paint(lo,[1,3,5,8].includes(i));
      c.fill(p);line(p,c.fillStyle,.69);
    }
    const filaments=new Path2D();
    for(let i=-14;i<=14;i++){
      const j=i/14,path=rail(1.15*j,i);
      if(i%4)filaments.addPath(path);
      else line(path,paint(j,false),1.28);
    }
    line(filaments,'#f7cc8172',.67);
    for(let i=0;i<6;i++){
      const x=i%2?1:-1;
      line(rail(x*(1.44+.19*i),x*(16+3.7*i),i*5,steps-i*2),
        i%2?'#ffd78a98':'#ce883481',i%3?.78:1.37);
    }
    // Interpolate across the polyline to keep each particle attached
    // to its own abscissa while the leading edge accelerates.
    function at(v){
      const index=v*steps,i=min(steps-1,Math.floor(index)),f=index-i;
      const a=points[i],b=points[i+1];
      return {x:a.x+(b.x-a.x)*f,y:a.y+(b.y-a.y)*f,
        nx:a.nx+(b.nx-a.nx)*f,ny:a.ny+(b.ny-a.ny)*f,
        width:a.width+(b.width-a.width)*f};
    }
    // A broken edge of globules, with fine satellite beads thrown clear.
    c.save();c.globalCompositeOperation='lighter';
    const amber=new Path2D(),brass=new Path2D();
    for(let i=0;i<drops.length;i++){
      const [s,k,f,v,l]=drops[i];
      if(s>open)continue;
      const {x,y,nx,ny,width}=at(s/open);
      const d=(v>.46?1:-1)*(width+3+148*k*k)*(.78+.27*sin(phase+s*8));
      const px=x+d*nx,py=y+d*ny;
      const r=(.38+pow(f,7)*3.6)*ease(open-s,0,.048);
      if(i%59===0)gleam(px,py,.18+f*.47,Math.atan2(-nx,ny),.76*ease(open-s,0,.048));
      else{
        const path=l>.4?amber:brass,rx=r*(1.1+.94*k),a=Math.atan2(-nx,ny);
        path.moveTo(px+rx*cos(a),py+rx*sin(a));
        path.ellipse(px,py,rx,r*.69,a,0,PI*2);
      }
    }
    c.fillStyle='#e29a3ca6';c.fill(amber);
    c.fillStyle='#ffda84a8';c.fill(brass);
    const spec=at(.21+.44*open);
    gleam(spec.x,spec.y,.57+.64*open,Math.atan2(-spec.nx,spec.ny),.7*ease(open,0,.26));
    c.restore();
  }

  return (t,w,h,back)=>{
    // Start the two foreground streams with reflections on the actual
    // chapter ring. The end of each arc is the first point of route().
    if(!back&&t<10.3){
      const u=ease(t,9.18,9.85),fade=1-ease(t,9.79,10.3);
      under(0,0,h>w?PI/2:0,1,fade*ease(t,9.18,9.49),()=>{
        const r=hypot(-187,338),angle=Math.atan2(338,-187)+1.12*(1-u);
        for(let j=0;j<2;j++){
          const a=angle+j*PI;
          for(let i=0;i<8;i++){
            const p=new Path2D();p.arc(0,0,r,a,a+.59*(1-i/8));
            line(p,i<5?'#ba7b2e32':'#fed3985e',4.5-.5*i);
          }
          gleam(r*cos(a),r*sin(a),.82,a+PI/2,.71);
        }
      });
    }
    const p=ease(t,9.57,10.59);
    if(p<=0)return;
    const reach=max(w,h)*.5;
    under(0,0,h>w?PI/2:0,1,p,()=>{
      if(back){
        // The case is lit from within, throwing gold into the surrounding ink.
        const g=c.createRadialGradient(0,0,300,0,0,max(731,reach));
        g.addColorStop(0,'#ffcf2600');g.addColorStop(.23,'#c380253d');
        g.addColorStop(.62,'#b7701b24');g.addColorStop(1,'#ffc33600');
        c.fillStyle=g;c.fillRect(-reach,-560,2*reach,1120);
      }else{
        const sheen=c.createRadialGradient(0,0,222,0,0,471);
        sheen.addColorStop(0,'#ffdb3700');sheen.addColorStop(.69,'#c7882634');sheen.addColorStop(1,'#ffe66f00');
        c.save();c.globalCompositeOperation='lighter';
        c.fillStyle=sheen;c.fillRect(-471,-471,942,942);c.restore();
      }
      for(const other of [false,true]){
        under(0,0,other?PI:0,1,back?.86:1,()=>current(t,reach,other,back));
      }
    });
  };
}
