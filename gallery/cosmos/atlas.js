// Original artwork for the sidereal clock. Each plate is drawn once at
// print resolution. The moving parts keep their own registration points.
function makeSiderealPlates(){
  'use strict';
  const {PI,sin,cos,sqrt,abs,max,min,pow}=Math,turn=2*PI;
  let seed=81987,c;
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const br='#a77e51',gold='#d6b479',ivory='#ffe7b2',blue='#7895aa',ink='#081322';
  function plate(width,height,scale,paint){
    const canvas=document.createElement('canvas');
    canvas.width=Math.round(width*scale);canvas.height=Math.round(height*scale);
    c=canvas.getContext('2d',{willReadFrequently:true});c.translate(canvas.width/2,canvas.height/2);c.scale(scale,scale);
    c.lineJoin=c.lineCap='round';
    paint();
    return canvas;
  }
  function at(x,y,rot,k,fn){
    c.save();c.translate(x,y);c.rotate(rot);c.scale(k,k);fn();c.restore();
  }
  function ramp(g,colors){
    colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col));
    return g;
  }
  const goldLeaf=(x,y,X,Y)=>ramp(c.createLinearGradient(x,y,X,Y),
    ['#b59869','#fff0be','#a67743','#e8c78a','#7a593e','#fff1be','#bd9259']);
  function stroke(p,col=gold,w=.9,fill){
    if(typeof p==='string')p=new Path2D(p);
    if(fill){c.fillStyle=fill;c.fill(p)}
    if(col){c.lineWidth=w;c.strokeStyle=col;c.stroke(p)}
  }
  function line(x,y,X,Y,col,w){
    const p=new Path2D();p.moveTo(x,y);p.lineTo(X,Y);stroke(p,col,w);
  }
  function oval(x,y,rx,ry,col,w,fill,a=0){
    const p=new Path2D();p.ellipse(x,y,rx,ry,a,0,turn);stroke(p,col,w,fill);return p;
  }
  const circle=(r,col,w,f)=>oval(0,0,r,r,col,w,f);
  function arc(x,y,r,a,b,col,w){
    const p=new Path2D();p.arc(x,y,r,a,b);stroke(p,col,w);
  }
  function radial(n,fn,a=0){
    for(let j=0;j<n;j++)at(0,0,a+turn*j/n,1,()=>fn(j));
  }
  function star(x,y,r,fill=ivory,tilt=0){
    at(x,y,tilt,r/15,()=>{
      stroke('M0 -15 Q1 -1 10 0 Q1 1 0 15 Q-1 1 -10 0 Q-1 -1 0 -15Z',null,0,fill);
    });
  }
  function ticks(n,r,major,minor,col,weight=1){
    radial(n,j=>{
      const length=j%5===0?major:j%2?minor:minor*1.32;
      line(0,-r,0,-r+length,col,weight*(j%5===0?1.76:.85));
    });
  }
  function rosette(r,n,m,offset,strength,col,w){
    const p=new Path2D();
    for(let j=0;j<=2200;j++){
      const a=turn*j/2200,R=r+strength*(cos(n*a+offset)+.17*sin(m*a+offset));
      p.lineTo(R*cos(a),R*sin(a));
    }
    stroke(p,col,w);
  }
  function stipple(count,r){
    for(let j=0;j<count;j++){
      const a=rnd()*turn,d=r*sqrt(rnd()),l=.22+rnd()*.96;
      c.fillStyle=j%3?'#f8da9328':'#0003106e';
      c.fillRect(d*cos(a),d*sin(a),l,.33+rnd()*.59);
    }
  }
  // Moving light will be clipped to this full disc. Crater rims flatten
  // towards the limb and are illuminated from one side of the plate.
  const moon=plate(620,620,2,()=>{
    const body=circle(299,'#b19d76',1.17,'#d1bf9b');
    c.save();c.clip(body);c.rotate(-.44);
    for(let j=-298;j<=298;j+=1.63){
      const h=sqrt(299*299-j*j);
      const p=new Path2D();
      for(let k=0;k<=48;k++){
        const x=h*(k/24-1);
        p.lineTo(x,j-.083*h*(1-x*x/(h*h))+.28*rnd());
      }
      stroke(p,rnd()<.61?'#624e406b':'#fff4d780',.41+.39*rnd());
    }
    // Broken maria silhouettes, with finer ejecta from two impact sites.
    for(const [x,y,rx,ry,a] of [[-99,-85,103,62,.4],[-148,1,53,108,.18],
      [35,-174,84,43,-.17],[81,-67,51,77,-.62],[160,-38,63,47,.06],[199,-121,36,40,0]]){
      at(x,y,a,1,()=>{
        const p=new Path2D();
        for(let j=0;j<196;j++){
          const b=turn*j/195,k=1+.076*cos(b*7+x)+.045*sin(b*14)+.09*(rnd()-.5);
          p.lineTo(rx*k*cos(b),ry*k*sin(b));
        }
        stroke(p,null,0,'#2d384b5c');
      });
    }
    for(let i=0;i<43;i++){
      const a=rnd()*turn,r=sqrt(rnd())*273,x=r*cos(a),y=r*sin(a);
      const patch=new Path2D();
      for(let j=0;j<95;j++){
        const b=turn*j/94,l=12+36*(.54+.35*sin(3*b+i)+.18*cos(7*b)+.24*rnd());
        patch.lineTo(x+l*cos(b),y+l*.72*sin(b));
      }
      stroke(patch,null,0,i%2?'#0b172c4d':'#11263748');
    }
    for(let i=0;i<673;i++){
      const a=rnd()*turn,d=sqrt(rnd())*294,x=d*cos(a),y=d*sin(a);
      const R=.64+pow(rnd(),6)*min(29,2+305-d),stretch=sqrt(1-d*d/90000);

      at(x,y,a,1,()=>{
        c.scale(stretch,1);c.rotate(-a);
        circle(R,'#594f42bb',.83,'#514f50a8');
        arc(0,0,R,2.16,5.42,'#fff2d5',max(.45,R*.09));
        arc(.11*R,.12*R,R*.74,-.49,1.92,'#eee2c7',.86);
        if(R>5)for(let k=-6;k<=6;k++){
          const h=sqrt(49-k*k)*R/8;
          line(-h,k*R/8,h,k*R/8,'#19233095',.7);
        }
      });
    }
    for(const [x,y] of [[-73,161],[131,14]])at(x,y,0,1,()=>{
      for(let j=0;j<93;j++){
        const b=turn*rnd(),l=27+191*pow(rnd(),2);
        line(8*cos(b),8*sin(b),l*cos(b+.03),l*sin(b+.03),'#fff7d73d',.38+rnd()*1.4);
      }
      circle(11,'#fae6bd',1.6,'#877964');arc(0,0,8,1.4,4.9,ivory,1.4);
    });
    stipple(29500,298);
    c.restore();
    arc(0,0,298.9,2.74,4.97,'#ffefcf',2.6);
    arc(0,0,296.8,2.94,5.29,'#fff2d9',.7);
  });
  const sky=plate(2100,1220,1,()=>{
    const wash=ramp(c.createRadialGradient(-201,-124,0,40,100,1180),
      ['#182f46','#0e2037','#07142a','#040d1c','#020713']);
    c.fillStyle=wash;c.fillRect(-1050,-610,2100,1220);
    c.rotate(-.216);
    // Several folded bands of stippling separated by a dark dust lane.
    for(let j=0;j<59200;j++){
      const x=rnd()*2310-1155,y=57*sin(x*.0053)-74*cos(x*.0031+.4);
      const d=(rnd()+rnd()+rnd()+rnd()-2)*(.5+.26*cos(x*.009)+.36)*180;
      const v=d+26*sin(x*.008+d*.013)+11*sin(x*.031+.04*d);
      const l=pow(rnd(),3)*1.49+.18;
      if(v>14*cos(x*.006)&&v<36+29*cos(x*.008))continue;
      c.fillStyle=j%7?j%3?'#8cb9dc3b':'#e0d7bb54':'#c1996544';
      c.fillRect(x,v+y,l,l*.73);
    }
    for(let j=0;j<2540;j++){
      const x=(rnd()-.5)*2320,y=(rnd()-.5)*1700;
      const r=.26+1.52*pow(rnd(),5);
      oval(x,y,r,r,null,0,j%5?'#d3ddde99':'#f1dc98ce');
    }
  });
  // Thin banks of engraved cloud, with the grain following each ridge.
  const mist=plate(1900,560,1.15,()=>{
    for(let j=0;j<4;j++){
      const coils=[];
      for(let x=-1070;x<1030;){
        const R=42+rnd()**2*146;
        coils.push([x,38+j*84-57*cos(x*.008+j)+rnd()*34,R]);x+=R*.81;
      }
      const y=x=>{
        let b=326;
        for(const [X,Y,R]of coils)if(abs(x-X)<R)b=min(b,Y-sqrt(R*R-(x-X)**2)*.77);
        return b;
      };
      const ridge=Array.from({length:951},(_,i)=>y(i*2-950));
      const path=new Path2D();path.moveTo(-950,280);
      ridge.forEach((Y,i)=>path.lineTo(2*i-950,Y));path.lineTo(950,280);
      stroke(path,'#d4be907a',1.14,['#1a2b3e','#111f33','#09162a','#040c1b'][j]);
      for(let k=1;k<78;k++){
        const p=new Path2D();
        ridge.forEach((Y,i)=>{
          const f=k/78;
          p.lineTo(2*i-950,Y+f*(300-Y)*.92+sin(i*.057+k*.23)*1.2);
        });
        stroke(p,k%3?'#060c19a6':'#c4cbbe4c',.42+rnd()*.81);
      }
    }
  });
  // One orbit of the seconds satellite advances each train by 1 / period.
  const trains=[
    {radius:268,period:12,size:16.8,rest:3.28},
    {radius:198,period:7,size:14.7,rest:4.83},
    {radius:121,period:4,size:11.4,rest:2.31}
  ];
  const dial=plate(1024,1024,2,()=>{
    const metal=goldLeaf(-457,-279,370,430);
    const glaze=ramp(c.createLinearGradient(-140,-410,166,379),['#0d1927','#172d41','#0c2035','#122336','#081225']);
    circle(495,br,1.1,'#060e1d');
    circle(474,metal,2.74,glaze);
    circle(456,br,1.14,'#091626');
    circle(399,metal,1.28,glaze);
    circle(347,metal,.8,'#081729');
    circle(314,br,1.2,glaze);
    for(const r of [480,467,459,451,445,416,408,402,392,386,355,351,344,339,327,318,312])
      circle(r,metal,r%4===0?1.55:.69);
    // Turned edge, bevel, knurl and a fine wire burnished at the lip.
    const bevel=ramp(c.createLinearGradient(-266,-406,335,346),
      ['#765132','#f9daa2','#50301e','#dfb975','#745032','#f7d69a','#453120']);
    circle(496,'#e2c18e',1.2);
    circle(489,bevel,11.3);
    radial(360,i=>{
      line(-2,-494,2,-485,i%5?'#201b23d4':'#fff3d7',1.56);
      line(-.5,-494,3.1,-485,'#fff1c282',.65);
    });
    circle(494,bevel,2.1);circle(484,ivory,.86);
    const cobalt=ramp(c.createRadialGradient(-78,-84,0,0,0,311),
      ['#244456','#14364b','#0c2339','#061629','#0c1d32']);
    circle(308,metal,1.4,cobalt);
    // Engine-turned flinqué under the vitreous enamel. Each flute and its
    // reflection meet at the hub, leaving the constellation lines readable.
    radial(144,j=>{
      const r=new Path2D('M0 -35 C-22 -93 -68 -137 -53 -218 Q-43 -274 0 -308');
      stroke(r,'#040b1dbf',2.08);
      at(1.45,0,0,1,()=>stroke(r,j%3?'#85b4bd47':'#b6b49a60',.86));
    });
    for(let r=57;r<300;r+=7)circle(r,'#08162a52',.67);
    // Black-polished screw seats and inset stones in the calendar race.
    for(let i=0;i<12;i++)at(0,0,i*PI/6,1,()=>{
      oval(0,-331,7,7,bevel,1.84,'#040b16');
      oval(0,-331,4.3,4.3,'#b48c53',.75,'#1d3a45');
      line(-3.2,-329.2,3.2,-332.8,'#f4dfa6',.93);
      line(-2.8,-328.4,3.5,-332,'#010715',1.12);
      for(const d of [-1,1])at(0,-331,0,1,()=>{
        c.scale(d,1);
        stroke('M10 -1 Q23 -9 35 -4 C54 3 49 11 38 7 Q30 2 39 0 Q44 1 41 4 M11 3 C24 -4 28 7 31 9 M51 6 Q61 4 72 8',metal,1.04);
        stroke('M16 0 Q23 0 26 6 Q20 5 16 0',null,0,br);
      });
    });
    // Sunken gilt rim and layered chamfers, with azimuthal polishing.
    const flash=spun(-1.17,['#74441e','#f7cc82','#674226','#b58355','#fff4c2','#815832']);
    for(const [r,width] of [[482,3.8],[477,1.18],[459,1.8],[451,1],[389,3.4],[350,1.25],[319,3.58]]){
      circle(r,'#040b18',width+2.13);circle(r,flash,width);
      arc(0,0,r-width*.49,3.2,5.29,'#fff1bcc4',.62);
      arc(0,0,r+width*.49,.003,1.61,'#fdd397aa',.56);
    }
    circle(308,bevel,2.1);circle(302,'#e5c28f9b',.84);
    // The turned scales occupy separate lands between the chapter
    // rings. The recessed teeth stay below the hour lozenges.
    const teeth=new Path2D(),flanks=new Path2D();
    for(let j=0;j<120;j++){
      const a=j*turn/120;
      for(const [delta,r] of [[-.5,469],[-.28,469],[-.17,474],[.17,474],[.28,469],[.5,469]]){
        const b=a+delta*turn/120;
        teeth.lineTo(r*sin(b),-r*cos(b));
      }
      flanks.moveTo(469*sin(a-.0147),-469*cos(a-.0147));
      flanks.lineTo(474*sin(a-.0089),-474*cos(a-.0089));
      flanks.lineTo(474*sin(a+.0089),-474*cos(a+.0089));
    }
    teeth.closePath();
    stroke(teeth,'#040c1a',3.1);stroke(teeth,flash,1.37);
    stroke(flanks,'#fff0bbbf',.66);
    circle(448,br,.74);
    ticks(600,449,4.4,1.95,'#f5d092',.62);
    // Paired incisions and an open railway for the fractions of a minute.
    for(const r of [417.1,411.7,397,393.7])circle(r,r>400?metal:bevel,.88);
    radial(240,j=>{
      line(0,-416.5,0,-411.9,j%4?'#c6a171c2':ivory,j%4?.71:1.45);
      if(j%2===0)oval(0,-395.4,1.13,1.13,null,0,j%10?'#aa814d':ivory);
    });
    for(let i=0;i<4;i++)rosette(404.6,60,120,i*PI/2,3.62,i%2?'#745638':'#e4bf80',.69);
    ticks(360,311,6.42,2.7,'#c59762',.64);
    radial(12,j=>{
      const a=PI/6;
      for(let k=0;k<3;k++){
        const start=.036+k*.012;
        arc(0,0,345.1-k*1.35,-PI/2+start,-PI/2+a-start,
          k===1?'#0a1223':'#dfa662',.49);
      }
    });
    // Outer minute railway. Paired lozenges stand in for hour numerals.
    ticks(300,444,25,9,metal,.94);
    ticks(120,385,19,5.1,'#d4b68d',.87);
    ticks(360,337,11.2,3.2,br,.75);
    for(let k=0;k<3;k++)rosette(463,90,205,k*turn/3,3,metal,.62);
    radial(60,i=>{
      if(i%5===0){
        stroke('M0 -454 L9 -428 L0 -395 L-9 -428Z',metal,1.32,ink);
        stroke('M0 -445 L4 -428 L0 -409 L-4 -428Z',gold,.69,ivory);
        oval(0,-375,12,12,metal,1.2,'#07131e');
        star(0,-375,9.4);
        for(const d of [1,-1])at(0,-375,d*.24,1,()=>{
          c.scale(d,1);stroke('M12 0 Q25 -13 38 -3 Q46 4 36 5 Q28 4 35 -1 M10 4 Q15 11 24 11',gold,.95);
        });
      }else if(i%2===0)oval(0,-429,2.2,2.2,null,0,ivory);
    });
    radial(12,j=>{
      const light=cos(j*turn/12);
      oval(0,-359,7,7,metal,.74,'#071222');
      for(let k=-6;k<=6;k++){
        const l=sqrt(43-k*k);
        line(-l,-359+k,l*light,-359+k,ivory,.72);
      }
      stroke('M-76 -301 Q0 -316 76 -301',br,.68);
      for(const sign of [-1,1])star(58*sign,-367,4.2,br);
    },PI/12);
    for(let j=0;j<840;j++){
      const a=rnd()*turn,d=312*sqrt(rnd());
      const x=d*cos(a),y=d*sin(a);
      if(j%36===0)star(x,y,1.7+rnd()*3.33,j%5?ivory:gold);
      else{c.fillStyle=j%7?'#dbe3eb8d':'#dfca9bbb';c.fillRect(x,y,1,1)}
    }
    const signs=[
      [-286,-41,-234,-83,-213,-66,-175,-84,-156,-113,-117,-127,-93,-178],
      [-216,-177,-198,-201,-184,-178,-177,-160,-140,-162,-120,-189],
      [-52,-301,-14,-283,-26,-244,18,-216,11,-183],
      [-71,134,-29,166,18,164,44,218,94,244,148,231,159,198],
      [77,93,140,111,173,83,202,98,244,74,272,93]
    ];
    for(const sign of signs){
      const p=new Path2D();
      for(let j=0;j<sign.length;j+=2)p.lineTo(sign[j],sign[j+1]);
      stroke(p,'#b9cdd499',.81);
      for(let j=0;j<sign.length;j+=2)star(sign[j],sign[j+1],j%6?4.3:9.4);
    }
    // Three stepped races. The dial and the movement use the very
    // same radii. The rings pass underneath both recessed registers.
    const polish=spun(-2.47,['#775238','#ffdf99','#704329','#dfa967','#fff2ca','#8b7048']);
    for(const {radius:r} of trains){
      circle(r,'#040812be',10.5);
      circle(r,'#061324',7.4);
      circle(r-4.2,polish,.87);circle(r+4.4,polish,1.05);
      circle(r+1.87,'#6f5942',.67);
      radial(120,i=>{
        line(0,-r-4.55,0,-r-(i%5?6.63:10.48),i%5?'#6d7d77':'#ddbe89',i%5?.66:1.16);
      });
      radial(12,i=>oval(0,-r-12.52,1.72,1.72,polish,.6,i%3?'#0a1623':ivory));
    }
    // The moon's brass seat and the small seconds register lie on
    // opposing sides of the centre staff.
    at(137,-145,0,1,()=>{
      circle(126,metal,1.55,ink);circle(122,br,.74);circle(114,gold,1.18);
      ticks(96,121,6,2.8,metal,.62);
    });
    at(-135,143,0,1,()=>circle(98,metal,.65,ink));
    // A recessed gilt collet and ruby chaton.
    circle(50,metal,2,'#071728');circle(45,bevel,3.7,'#101c2b');
    ticks(48,41,13,5,gold,.7);circle(26,metal,3.4,ink);
    for(let j=0;j<4;j++)at(0,0,j*PI/2+PI/4,1,()=>oval(0,-38,2.3,2.3,br,.69,ivory));
    stipple(21900,477);
  });
  // Hands are cut with negative spaces. Their cast shadows move with them,
  // while the embossed centre pin stays fixed to the dial.
  function hand(long){
    return plate(140,1060,2,()=>{
      const edge=goldLeaf(-28,-352,27,37);
      const facet=ramp(c.createLinearGradient(-25,-158,25,-155),
        long?['#7d5430','#e8ca94','#1e3141','#081324','#586361','#ffd194','#68442d']
            :['#3f2b25','#b8894c','#f9dfa9','#765339','#c19153','#ffd599','#593d2e']);
      const R=long?322:206;
      c.scale(1,R/322);
      stroke('M-5 102 L-10 32 Q-17 -66 -28 -148 Q-30 -169 -18 -192 L-7 -248 L-5 -298 L5 -298 L7 -248 L18 -192 Q30 -169 28 -148 Q17 -66 10 32 L5 102Z',edge,1.8,facet);
      c.save();c.globalCompositeOperation='destination-out';
      stroke('M0 -48 Q-12 -110 -17 -155 Q-13 -194 0 -221 Q13 -194 17 -155 Q12 -110 0 -48Z',null,0,ink);
      c.restore();
      for(const d of [-1,1])at(0,0,0,1,()=>{
        c.scale(d,1);
        stroke('M0 -48 Q-12 -110 -17 -155 Q-13 -194 0 -221 M3 -234 L3 -297 M3 18 Q3 46 3 98',long?gold:ink,1.18);
        stroke('M-5 -294 Q-33 -288 -36 -320 Q-34 -331 -26 -338 M0 -348 Q-37 -381 -11 -403',edge,1.86);
      });
      stroke('M-27 -149 Q-17 -52 -10 21 M27 -149 Q18 -59 10 21',ivory,.87);
      for(const d of [-1,1])at(0,0,0,1,()=>{
        c.scale(d,1);
        stroke('M5 -227 Q28 -214 23 -188 Q19 -206 13 -203 Q7 -198 13 -194',edge,1.31);
        line(1,-240,1,-293,'#fff9d8',1);
      });
      oval(0,-322,26,26,edge,4.7);
      oval(0,-322,21.6,21.6,ivory,.97);oval(0,-322,17.3,17.3,edge,.84);
      stroke('M0 -348 L13 -386 L0 -432 L-13 -386Z',gold,1.26,edge);
      stroke('M0 -354 L4 -386 L0 -418 L-4 -386Z',null,0,ink);
      oval(0,118,18,18,edge,4);
      star(0,118,12,gold);
    });
  }
  // Plates for an equatorial observatory. The windows, rotating shutter
  // and cast shadow are drawn separately as the sun crosses the drum.
  const tower=plate(540,540,1.65,()=>{
    const stone=ramp(c.createLinearGradient(-123,0,121,0),
      ['#070e1d','#172a3a','#284553','#40504d','#95805a']);
    const roof=ramp(c.createLinearGradient(-96,0,96,0),
      ['#081225','#10283b','#23525d','#53706b','#c59f64']);
    const dome=new Path2D('M-103 -89 A103 103 0 0 1 103 -89Z');
    stroke(dome,gold,1.1,roof);
    c.save();c.clip(dome);
    for(let i=-9;i<=9;i++){
      const p=new Path2D();
      for(let j=0;j<=44;j++){
        const a=j*PI/88;
        p.lineTo(103*sin(i*PI/18)*sin(a),-89-103*cos(a));
      }
      stroke(p,'#080f1f',2.1);
      at(1.6,0,0,1,()=>stroke(p,'#e7c487a3',.9));
    }
    for(let j=0;j<800;j++){
      const x=rnd()*228-114,y=-90-rnd()*103;
      line(x,y,x+14*rnd(),y,'#0a1a2b5e',.4+rnd());
    }
    c.restore();
    stroke('M23 -190 Q51 -171 61 -90 L26 -90 Q24 -147 8 -193Z',br,1.5,'#050d18');
    stroke('M-11 -193 L-11 -198 L16 -198 L16 -192Z',gold,1,ink);
    line(0,-194,0,-239,gold,1.5);
    stroke('M-10 -217 L0 -227 L10 -217 L0 -208Z',gold,1,ink);
    oval(0,-217,16,16,gold,.93);line(-24,-217,24,-217,gold,.81);
    // Central drum, narrow clerestory, two lateral study wings.
    for(let side of [-1,1])at(0,0,0,1,()=>{
      c.scale(side,1);
      stroke('M89 105 L89 -6 L160 -6 L180 -30 L205 -30 L235 -2 L235 112Z',br,.88,ink);
      stroke('M137 -4 L193 -47 L248 -4Z',gold,.82,'#152635');
      for(let j=0;j<10;j++){
        const x=113+12*j;
        line(x,5,x,95,'#425462',3);
        line(x-2,5,x-2,br,.52);
      }
      line(109,0,244,0,gold,2);line(121,53,234,53,br,1);
      line(192,-45,192,-73,br,1.7);
    });
    c.fillStyle=stone;c.fillRect(-104,-89,208,318);
    for(let j=0;j<700;j++){
      const x=rnd()*210-105,y=-88+rnd()*266;
      line(x,y,x,y+rnd()*32,j%6?'#090c193d':'#e0b4733e',rnd()*1.25);
    }
    for(const y of [-89,-82,-64,-37,-31,49,59,86,133]){
      c.fillStyle='#070f1f';c.fillRect(-113,y,226,6);
      line(-113,y,113,y,gold,1.38);line(-110,y+3,110,y+3,br,.67);
    }
    for(let j=-6;j<=6;j++){
      const k=cos(j*.242);
      at(100*sin(.242*j),0,0,1,()=>{
        c.scale(k,1);
        c.fillStyle=ink;c.fillRect(-6,-59,12,16);
        stroke('M-7 42 L-7 -9 A7 7 0 0 1 7 -9 L7 42Z',br,.72,ink);
        line(-11,-24,-11,47,'#051325',2.6);line(-9,-24,-9,47,'#ba915e98',1.19);
        line(0,-15,0,42,br,.84);line(-7,-6,7,-6,br,.84);
      });
    }
    for(let i=0;i<45;i++){
      const x=i*5-110;
      line(x,-88,x,-100,br,.9);
    }
    line(-110,-100,110,-100,gold,1.32);
  });
  // The recessed seconds register and the astronomical enamel share
  // a polished copper lip, with a fine five-part seconds scale.
  function spun(angle,colors){
    const g=c.createConicGradient?c.createConicGradient(angle,0,0):
      c.createLinearGradient(-69,-63,69,63);
    return ramp(g,colors.concat(colors[0]));
  }
  // Gold is the cut edge of the lacquer. The seconds index rides on
  // the channel, leaving the compass rose unobscured.
  const secondsFace=plate(204,204,5,()=>{
    const gilt=spun(-2.28,['#fff2c9','#bf9259','#513626','#b1814b','#fff0bd',
      '#c59655','#765032','#edc786','#fff6cd','#9e6a3c','#573724','#d5a564']);
    const lip=spun(.26,['#583e28','#edbf80','#fdf0c2','#815730','#523725',
      '#ffe2a9','#ba8049','#70442a','#fff0b5','#a9693d']);
    const vault=ramp(c.createRadialGradient(-22,-26,0,0,0,87),
      ['#24475a','#10283e','#091a2e','#030a17']);
    circle(101,null,0,'#02081066');
    circle(98.6,'#0b1119',1.4,vault);
    circle(97.7,lip,1.2);circle(96.4,gilt,1.5);circle(93.4,lip,3.6);
    circle(91.5,gilt,.59);circle(90.7,'#030917',1.16);
    // Silk brushing on the annular seconds scale.
    for(let i=0;i<48;i++)circle(77.86+i*.26,i%2?'#304251':'#122336',.22);
    radial(300,i=>{
      const major=i%5===0;
      const end=i%25===0?79.1:major?82.02:85.61;
      line(.24,-88.36,.24,-end+.28,'#000916',major?1.03:.51);
      line(0,-88.5,0,-end,major?'#fee8bb':'#bdad8e',major?.53:.198);
    });
    radial(12,i=>{
      const l=i%3?1:1.4;
      at(0,-84,0,l,()=>{
        stroke('M0 -4.6 L1.3 -.6 L0 4.5 L-1.3 -.6Z','#352419',.26,'#93663e');
        stroke('M0 -4.6 L0 4.5 L-1.3 -.6Z',null,0,'#ffeec3');
        line(0,-3.65,0,3.5,ivory,.23);
      });
    });
    circle(88.8,gilt,.37);circle(78.35,lip,.58);
    circle(72.6,'#020711',10.5);
    circle(75.96,gilt,.54);circle(69.46,lip,.8);
    circle(67.46,gilt,.38);
    // Rose engine cut. Two interleaved passes catch opposite edges of
    // the engraving, under translucent midnight enamel.
    for(let i=0;i<29;i++){
      const p=new Path2D();
      for(let j=0;j<=1008;j++){
        const a=turn*j/1008,r=43.7+.686*i+2.36*cos(42*a+.36*i);
        p.lineTo(r*cos(a),r*sin(a));
      }
      stroke(p,'#010e1c',.4);
      at(-.13,-.14,0,1,()=>stroke(p,i%4?'#58949a67':'#9fa67e93',.184));
    }
    circle(66.8,lip,.63);circle(65.1,gilt,.23);
    // A recessed compass rose replaces the balance. All fine cutting
    // belongs to this static plate, including the two opposed lathe passes.
    circle(43.2,lip,1.27,'#030917');
    circle(41.64,gilt,.51,vault);
    circle(38.2,lip,.56);circle(35,gilt,.38);
    radial(120,i=>{
      const long=i%15===0,mid=i%5===0;
      line(0,-41,0,-(long?35.6:mid?37.2:39.4),mid?ivory:'#a8875c',long?.58:.29);
    });
    for(let j=0;j<16;j++){
      const path=new Path2D();
      for(let k=0;k<=512;k++){
        const a=k*turn/512,offset=j*.056;
        const r=24+9.7*cos(8*a+offset)+.75*cos(24*a-offset);
        path.lineTo(r*sin(a),-r*cos(a));
      }
      stroke(path,j%4?'#5c919a86':'#e0b471ad',j%4?.22:.36);
    }
    // Two beveled facets per point, a midnight-blue slit down the long
    // points, and paired leaf springs curving through the open angles.
    radial(8,i=>{
      const length=i%2?28.6:39.7;
      const edge='M0 -'+length;
      stroke(edge+' L5.46 -9.8 L0 -6.6 L-5.46 -9.8 Z','#050b18',1.5,'#7d522d');
      stroke(edge+' L0 -6.6 L-5.46 -9.8 Z',null,0,i%2?'#bd9457':'#f5d38b');
      stroke(edge+' L5.46 -9.8 L0 -6.6 L-5.46 -9.8 Z',gilt,.47);
      if(!(i%2)){
        stroke('M0 -31 L2.1 -14 L0 -10 L-2.1 -14 Z',lip,.38,'#0a1f32');
        line(-.41,-14,-.41,-24,ivory,.31);
      }
      at(0,0,PI/8,1,()=>{
        for(const side of [-1,1])at(0,0,0,1,()=>{
          c.scale(side,1);
          stroke('M0 -9 C9 -15 2 -23 0 -31 M0 -14 Q4.6 -17 0 -24',gilt,.45);
        });
        oval(0,-32.4,1.18,1.18,lip,.39,ivory);
      });
    });
    circle(10,gilt,.59,'#081627');circle(8.26,lip,1.5);
    circle(6.5,gilt,.54,'#191527');circle(5.2,lip,.72,'#911e37');

  });
  const grain=plate(288,288,1,()=>{
    const noise=c.createImageData(288,288);
    for(let n=0;n<noise.data.length;n+=4){
      const i=rnd()>.52?244:2;
      noise.data[n]=i;noise.data[n+1]=i;noise.data[n+2]=i;noise.data[n+3]=rnd()*24;
    }
    c.putImageData(noise,0,0);
  });
  return {sky,moon,dial,mist,grain,tower,secondsFace,trains,minute:hand(true),hour:hand(false)};
}
