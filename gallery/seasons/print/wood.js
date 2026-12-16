// Ink outlines and pigments share the same wood joints throughout the year.
function riverTree(P){
  const {ctx:c,at,tint,rect,oval,line,fade,aura,wash,ease,unit,mix,seeded,inks,base,gold,light}=P;
  const {PI,sin,cos,min,max,pow,abs,hypot,atan2}=Math,turn=2*PI;
  const blossomColours=[
    ['#8e4b42','#efa48c','#fff1d4','#fffbe4'],['#293752','#766398','#d3b6dd','#ede1f5'],
    ['#a13616','#dd6926','#ffb840','#fff1a3'],['#325578','#8dabc3','#e9f4f3','#f7f9ea'],
    ['#8d4d38','#e5ae7b','#fee5be','#fff8d5']
  ];
  const pigment=[
    ['#102e30','#326651','#829758','#ccad4e'],['#052736','#0b4f50','#529b79','#d4cc79'],
    ['#691c14','#b83c1c','#eb8226','#ffc367'],['#152d43','#456984','#bcd7e5','#f3efe3'],
    ['#07242b','#205047','#638460','#d3af60']
  ];
  function petal(type,variation){
    const shades=blossomColours[type];
    const shape=new Path2D('M0 2 C-5 -6 -17 -9 -17 -22 C-17 -31 -11 -41 -4 -40 Q0 -36 2 -39 C12 -43 18 -31 16 -20 C15 -10 4 -5 0 2 Z');
    line(shape,shades[3],.7,fade(2,0,-2,-41,...shades));
    c.save();c.clip(shape);
    const p=new Path2D();
    for(let j=-6;j<=6;j++){
      p.moveTo(j*.36,1);
      p.bezierCurveTo(j*.7,-9,j*3.4+sin(variation)*4,-25,j*3.2,-41);
    }
    line(p,'#a7614b61',.38);c.translate(.5,0);line(p,'#fff6dd7c',.36);c.restore();
    line('M0 -1 Q-14 -9 -16 -25 M-15 -30 Q-10 -42 -5 -39',shades[3],.72);
  }
  function blossom(type,seed,open){
    const rn=seeded(seed+197),n=type===2?4:5;
    const spread=ease(open,0,.96);
    if(open<.01)return;
    oval(0,0,9,9,'#744127',gold,1);
    for(let j=0;j<n;j++){
      const a=(j-n/2)*turn/n*(.17+.83*spread)+rn()*.17;
      const scale=(.82+rn()*.32)*(.27+.73*spread);
      at(0,0,a,scale*(.48+.52*spread),()=>petal(type,seed+j),1,scale);
    }
    if(spread<.3)return;
    const core=type===2?5:8;
    oval(0,0,core,core,aura(-1,-1,core,'#b66522','#d58c3e','#e6b34b'));
    for(let j=0;j<(n===4?8:19);j++){
      const a=j*2.4+rn()*.19,r=core*(.55+rn()*1.32)*spread;
      const x=cos(a)*r,y=sin(a)*r;
      const p=new Path2D();p.moveTo(cos(a)*1.7,sin(a)*1.7);p.quadraticCurveTo(.55*x-1.8,.55*y,x,y);
      line(p,'#fff0a8',.58);
      oval(x,y,1.27,.81,j%3?'#ffe080':'#fff1bd','#9a4e24',.27,a);
    }
  }
  const blade=new Path2D('M0 0 C-13 -12 -21 -29 -14 -49 Q-10 -62 0 -78 C3 -66 18 -59 18 -36 C18 -19 6 -9 0 0Z');
  const vein=new Path2D('M0 4 Q-5 -38 0 -77');
  const ribs=new Path2D();
  for(let j=0;j<10;j++)for(const d of [1,-1]){
    const y=-3-j*6.1;
    ribs.moveTo(-1.6,y);ribs.quadraticCurveTo(d*8,y-5,d*21,y-22);
  }
  function leaf(type,curled=1){
    const [shade,deep,mid,tip]=pigment[type];
    line(blade,tip,.7,fade(-9,-7,7,-74,shade,deep,mid,tip));
    c.save();c.clip(blade);
    line('M0 0 Q-6 -33 0 -79 L-39 -75 L-30 5Z',null,0,shade+'70');
    line(ribs,shade+'9b',.89);c.translate(.42,-.47);line(ribs,light+'96',.44);c.restore();
    line(vein,tip,1);
    if(curled>.4)line('M5 -8 Q24 -35 10 -53 Q21 -26 5 -8',null,0,light+'70');
  }
  function flake(r){
    for(let j=0;j<6;j++)at(0,0,j*PI/3,r/30,()=>{
      line('M0 0V-30 M-8 -23L0 -15L8 -23 M-5 -29L0 -24L5 -29 M-6 -11L0 -8L6 -11','#fff8dc',.78);
    });
  }
  // The raceme hangs under its own weight. Bend grows towards the tip.
  function wisteria(t,n,open){
    if(open<=.02)return;
    const rn=seeded(n*19+33),tip=198*open;
    const x=y=>.039*y*sin(t*3+n+y/67)+.00046*y*y*cos(t*1.88+n);
    const p=new Path2D();
    for(let i=0;i<=32;i++){const y=i*tip/32;p.lineTo(x(y),y)}
    line(p,'#183f38',1.83);line(p,'#c5bd79',.51);
    for(let j=0;j<33;j++){
      const v=j/33,y=7+194*v,b=rn();
      const d=j%2?1:-1,s=(.97-.54*v)*(.7+.63*rn())*ease(open,v-.04,v+.12);
      if(!s)continue;
      at(x(y)+d*(2+9*b)*(1-v),y,d*.5+.16*sin(4*t+j),s,()=>{
        line('M0 0 C-16 1 -13 15 -3 19 Q0 27 5 20 Q16 11 8 4Z','#eed3e9',.48,
          fade(-5,19,1,0,'#483957','#756c9c','#ceaacc','#fff0cc'));
        line('M-1 16 Q-7 3 5 4 M1 13 Q9 6 5 4','#ffe9ee',.51);
      });
    }
  }
  const limbs=[
    [49, [1100,-305,794,-179,741,-268,579,-153,445,-64,388,-146,283,-71,184,-1,117,-68,0,0]],
    [22, [583,-155,428,-112,448,-276,287,-254,224,-247,191,-301,144,-275]],
    [8, [307,-257,264,-255,242,-194,198,-189,176,-187,135,-200,98,-167]],
    [14, [405,-105,344,-48,416,38,303,63,254,74,234,127,171,116]],
    [6, [309,61,275,69,239,55,197,67]],
    [8, [281,-69,189,-73,203,-152,145,-146,59,-126,58,-171,-45,-150]],
    [4, [74,-146,28,-131,28,-82,-38,-70]],
    [4.7,[119,-30,59,-25,40,53,-42,46,-78,47,-105,84,-125,102]],
    [3,[47,16,14,38,-57,12,-87,5]],
    [13,[771,-222,697,-149,748,-92,653,-45,568,-2,608,77,507,78]],
    [7,[648,-42,599,-39,538,-72,497,-23]],
    [8,[442,-193,473,-369,326,-360,312,-421]]
  ];
  const joints=[],wood=[];
  const rnd=seeded(315),cubic=(a,b,d,e,u)=>a*(1-u)**3+3*b*u*(1-u)**2+3*d*u*u*(1-u)+e*u**3;
  limbs.forEach(([radius,p],index)=>{
    const edge=new Path2D(),bark=new Path2D(),shine=new Path2D(),snow=new Path2D();
    const A=[],B=[],C=[],D=[];
    let prevX=p[0],prevY=p[1],length=0,rough=0;
    for(let j=2;j<p.length;j+=6)for(let i=0;i<=72;i++){
      if(j>2&&!i)continue;
      const u=i/72,f=(j-2+6*u)/(p.length-2);
      const x=cubic(p[j-2],p[j],p[j+2],p[j+4],u),y=cubic(p[j-1],p[j+1],p[j+3],p[j+5],u);
      const dx=x-prevX,dy=y-prevY,angle=atan2(dy,dx||-.01);
      prevX=x;prevY=y;length+=hypot(dx,dy);
      rough=.87*rough+rnd()-.5;
      const r=radius*(1-f)**1.26+.69,thick=r*(1+.16*sin(f*41))+.37*rough;
      const nx=-sin(angle),ny=cos(angle);
      A.push([x+nx*thick,y+ny*thick-rough]);
      B.push([x-nx*thick,y-ny*thick-rough]);
      C.push([x+nx*thick,y+ny*thick-rough-(3+r*.17+1.88*cos(x*.1))]);
      D.push([x+nx*thick,y+ny*thick-rough+1]);
      if(i>1){
        const k=rnd()*2-1;
        bark.moveTo(x+k*nx*r,y+k*ny*r);
        bark.lineTo(x+dx*(1+9*rnd())+k*nx*r,y+dy*3+k*ny*r);
      }
      if(length>29+18*rnd()||f===1){
        if(x<850)joints.push([x,y,index,angle,rnd(),rnd(),rnd(),f===1]);
        length=0;
      }
    }
    A.concat(B.reverse()).forEach(point=>edge.lineTo(...point));edge.closePath();
    C.concat(D.reverse()).forEach(point=>snow.lineTo(...point));snow.closePath();
    for(let j=0;j<A.length;j++)shine.lineTo(...A[j]);
    wood.push({edge,bark,snow,shine,radius});
  });
  function bough(t,season,still=false){
    const spring=still?(season===0||season===4?1:0):1-ease(t,2.08,3.45);
    const green=still?(season===3?0:1):ease(t,1.61,3.32);
    const amber=still?(season===2?1:0):ease(t,4.74,6.08);
    const snow=still?(season===3?1:0):ease(t,7.46,8.9);
    const summer=still?(season===1?1:0):ease(t,2.23,3.59)*(1-ease(t,4.86,5.82));
    const drop=still?(season===3?1:0):ease(t,6.22,8.25);
    function foliage([x,y,k,angle,b,v,d,end],j){
      const side=j%2===0?1:-1;
      const size=.48+.61*b;
      const bloom=still?spring:ease(t,.14+d*.83,1.58+v*.48)*spring;
      const blade=green*(1-ease(drop,v*.67,.69+v*.31));
      if(blade>.01){
        const kind=amber>v?2:summer>.1?1:still?season:0;
        const magnitude=size*blade*(spring>.6?.78:1.16);
        at(x,y,side*(.61+b*1.75)+(2.7*d-.7)+.12*sin(t*3+v*19),magnitude,()=>leaf(kind,v));
        if(d>.36)at(x,y,-side*(.31+v*2.38)+.17*cos(t*3+j),magnitude*.83,()=>leaf(kind,d));
      }
      if(bloom>.01&&(j%3!==0||end)){
        at(x,y,d*turn+.03*sin(t+j),size*.59,()=>blossom(season===4?4:0,j,bloom),1,size*(.37+.23*d));
        if(v>.54)at(x+17,y+8,d*4,.33,()=>blossom(0,j+29,bloom*.7));
      }
      if(amber>.34&&drop<.86&&v>.69){
        for(let m=0;m<3;m++)at(x+m*9,y+sin(m*4)*7,m+.2,.28,()=>blossom(2,j,amber*(1-drop)));
      }
      if(snow>0&&end){
        oval(x,y,4.1,2.43,'#cf6a39','#f7c99d',.65,.44);
        tint(snow,()=>line('M'+(x-3)+' '+(y-2)+'l6 2','#e6f3f1',1.6));
      }
    }
    joints.forEach((p,j)=>{if(j%2===0)foliage(p,j)});
    for(const {edge,bark,snow:cap,shine,radius} of wood){
      line(edge,'#9d6635',.71,fade(0,-260,0,62,'#332423','#39231b','#211919','#130f1a'));
      c.save();c.clip(edge);line(bark,'#c5905891',radius>14?1.02:.52);c.restore();
      line(shine,'#e4b477',radius>14?1.73:.95);
      if(snow>0)tint(snow,()=>line(cap,'#f9f1d7',.7,'#d8e4e8'));
    }
    joints.forEach((p,j)=>{if(j%2)foliage(p,j)});
    if(summer>.04){
      for(const [n,x,y,k] of [[1,5,-1,1.26],[2,103,-27,.92],[3,196,67,1.12],[4,236,100,.69],[5,406,-97,1.05],[6,104,-163,.71],[7,511,77,1.3],[8,-98,82,.84]]){
        at(x,y,.037*sin(n+t*2),k,()=>wisteria(t,n,summer));
      }
    }
    if(spring>.02){
      const open=still?1:.13+.87*ease(t,.04,1.32);
      at(0,0,-.36+.056*cos(3*t),still?.92:1.24,()=>blossom(season===4?4:0,25,open),spring);
    }
  }
  return {leaf,petal,blossom,bough,flake};
}

