// Circular marquetry, projected from the same plane as the seven masks.
function roundMarquetry(){
  const {sin,cos,PI,abs}=Math,TAU=2*PI;
  const top=document.createElement('canvas');top.width=top.height=2304;
  let c=top.getContext('2d');c.translate(1152,1152);c.scale(1.15,1.15);
  const grad=c.createRadialGradient(-30,-290,0,0,0,1000);
  for(const [k,v] of [[0,'#221616'],[.39,'#170e11'],[.63,'#11090a'],[.85,'#27090d'],[.95,'#321017'],[1,'#19090a']])grad.addColorStop(k,v);
  c.fillStyle=grad;c.beginPath();c.arc(0,0,1000,0,TAU);c.fill();
  function circle(x,y,r,ink,weight=1,fill){
    c.beginPath();c.arc(x,y,r,0,TAU);
    if(fill){c.fillStyle=fill;c.fill()}
    if(ink){c.strokeStyle=ink;c.lineWidth=weight;c.stroke()}
  }
  function path(d,ink,w,fill){
    const p=new Path2D(d);if(fill){c.fillStyle=fill;c.fill(p)}
    if(ink){c.lineWidth=w;c.strokeStyle=ink;c.stroke(p)}
  }
  const ink='#c39357',high='#f4d796',low='#73412f';
  for(let r=10;r<947;r+=3.4)circle(0,0,r,'rgba(198,141,96,'+(.04+.028*sin(r*2))+')',1.2);
  for(const [r,w,color] of [[983,31,'#200e0a'],[976,14,'#592a18'],[970,2.3,high],[996,2,ink],[989,5,low],[983,1,high],[962,3,low],[947,1.7,ink],[941,.9,ink],[920,2,low],[886,1.6,ink],[880,1,low],[868,1.8,low],[590,1,'#5e3425'],[568,1,'#5e3425']])circle(0,0,r,color,w);
  for(let j=0;j<240;j++){
    c.rotate(TAU/240);
    circle(0,-977,3.8,low,.8,'#b8793e');circle(-1,-978,1.55,null,0,high);
    if(j%2===0)path('M0 -948 Q-20 -957 -20 -968 Q-12 -962 0 -955 Q12 -962 20 -968 Q20 -957 0 -948',ink,1.4,'#704827');
  }
  for(let j=0;j<84;j++){
    c.rotate(TAU/84);
    path('M-34 -909C-18 -922 -5 -929 0 -916 C8 -934 26 -929 34 -909 Q14 -893 0 -897Q-14 -893 -34 -909',low,1.8);
    path('M0 -925 C-19 -939 -28 -911 -12 -918 C-6 -921 -19 -930 -16 -919 M0 -925 C19 -939 28 -911 12 -918 C6 -921 19 -930 16 -919 M0 -894 Q-7 -908 0 -922 Q7 -908 0 -894',ink,1.35,'#662b28');
    circle(0,-932,2,null,1,high);
  }
  for(let j=0;j<14;j++){
    c.rotate(TAU/14);
    for(const dir of [-1,1]){
      c.save();c.scale(dir,1);
      path('M0 -859 Q15 -738 128 -739 Q161 -738 145 -775 C138 -786 115 -783 114 -769 C110 -730 200 -749 192 -840 M0 -859 Q42 -825 37 -774 Q71 -685 176 -696',low,1.6);
      for(let n=0;n<12;n++){
        c.save();c.translate(16+n*10,-819+64*sin(n*.12));c.rotate(n*.09);
        path('M0 0Q-23 -12 -8 -54 Q-3 -30 0 0 M0 -1Q0 -21 -6 -39','#743425',1.4,'#42151b');
        c.restore()
      }
      c.restore()
    }
  }
  for(let j=0;j<180;j++){
    c.rotate(TAU/180);
    path('M0 -602 Q-6 -574 0 -554 Q6 -574 0 -602','#503126',1.5);
  }
  // The engraved medallion shares the plane, centre and axes of the seven seats.
  const rosette=document.createElement('canvas');
  rosette.width=rosette.height=1152;
  c=rosette.getContext('2d');c.translate(576,576);c.scale(1.15,1.15);
  c.save();
  c.lineCap='round';c.lineJoin='round';
  c.scale(.82,.82);
  const gilt=c.createLinearGradient(-225,-400,195,410);
  [[0,'#6e4328'],[.23,'#c58c49'],[.36,'#885a36'],[.5,'#d6af6a'],[.64,'#9c6842'],[.84,'#b9844e'],[1,'#654128']].forEach(([v,k])=>gilt.addColorStop(v,k));
  const folded='#571621',seam='#98572a',rose='#a43836';
  // The ends of the red silk interlace between one foliate spray and the next.
  for(let i=0;i<7;i++){
    c.rotate(TAU/7);
    path('M-125 -259 C-108 -307 -26 -422 47 -398 S99 -255 162 -275 C94 -238 91 -361 31 -379 S-101 -308 -125 -259Z',seam,1.35,'#3e1119');
    for(let k=0;k<5;k++){
      const y=k*3;
      path('M-125 -259 C-104 -309 '+(-26-y)+' '+(-422+y)+' '+(47-y)+' '+(-398+y*1.26)+' S'+(99-y*.7)+' '+(-255+y)+' 162 -275',rose,.84);
    }
    path('M-164 -297 Q-103 -346 -76 -400 Q-52 -451 -104 -445 C-136 -441 -123 -403 -102 -415 C-92 -425 -105 -430 -109 -422 M-78 -395 Q-53 -469 -13 -474',gilt,2.0);
    circle(-13,-474,4.3,gilt,1.7,folded);
    path('M-66 -437 C-83 -480 -24 -461 -19 -499 C-17 -455 -61 -465 -66 -437Z',seam,1.4,'#42251a');
    // Three small pearls in each loop, echoing the chandelier drops.
    for(let n=0;n<3;n++)circle(13+n*15,-424-n*4,4-n*.68,null,0,gilt);
  }
  for(let i=0;i<7;i++){
    c.rotate(TAU/7);
    // Seven lobes, with an engraved folded red core and double scrolled sides.
    path('M0 -28 C-77 -112 -96 -179 -36 -235 C-20 -249 -4 -272 0 -312 C4 -272 20 -249 36 -235 C96 -179 77 -112 0 -28Z',gilt,2.5,'#201015');
    path('M0 -29 Q-7 -85 -35 -133 C-60 -181 -4 -214 0 -264 C4 -214 60 -181 35 -133 Q7 -85 0 -29Z',seam,1.5,folded);
    for(const sign of [-1,1]){
      c.save();c.scale(sign,1);
      for(let j=0;j<6;j++){
        const dx=j*4;
        path('M0 -40 Q'+(5+dx*.38)+' -103 '+(11+dx)+' -135 C'+(20+dx*1.27)+' -180 '+(6+dx*.38)+' -193 0 -244',j===1?gilt:rose,1.14);
      }
      path('M6 -65 C71 -194 146 -96 91 -74 C60 -64 51 -103 75 -108 C93 -111 95 -91 82 -89 M15 -65 C90 -181 121 -95 90 -81 M53 -190 C20 -225 86 -250 117 -219 C155 -180 107 -113 76 -158 C58 -188 100 -205 105 -182 C108 -169 91 -164 92 -176',gilt,2.55);
      path('M117 -220 C156 -180 105 -106 77 -147 Q68 -159 70 -167 M46 -223 C89 -316 143 -264 117 -242 C100 -232 92 -248 104 -254 M77 -243 Q109 -319 65 -345',seam,1.56);
      path('M2 -70 C29 -137 78 -162 45 -189 C63 -186 62 -176 66 -171 C76 -143 23 -119 2 -70Z M32 -236 C69 -266 45 -304 21 -308 Q43 -296 38 -281 Q27 -290 16 -282 Q32 -274 32 -236Z',gilt,1.45,'#794425');
      path('M50 -140 Q52 -142 54 -144 M16 -259 Q28 -244 48 -237 M54 -204 Q53 -224 74 -228',high,1.2);
      circle(82,-89,3.6,seam,1.3,gilt);
      c.restore();
    }
    path('M0 -268 Q-9 -287 0 -303 Q9 -287 0 -268Z',gilt,1.6,'#863b24');
    circle(0,-329,3.4,null,0,gilt);
  }
  for(let i=0;i<7;i++){
    c.rotate(TAU/7);
    path('M0 -14 C-18 -38 -29 -69 0 -92 C29 -69 18 -38 0 -14Z M0 -14 Q-13 -52 0 -80 Q13 -52 0 -14Z',gilt,1.8,'#341516');
  }
  circle(0,0,29,gilt,2.3,'#250c10');circle(0,0,21,gilt,1.65,'#5a1420');
  path('M-12 3 Q-15 -12 3 -14',high,2.2);
  c.restore();
  const surface=document.createElement('canvas');
  let saved='';
  function table(g,w,h,P,t,shine,interactive){
    const n=P(0,0,1,true),s=P(0,0,-1,true);
    const rx=P(1,0,0,true).k/Math.sqrt(1-P.fraction**2);
    const cx=P.cx,cy=(s.y+n.y)*.5, ry=(n.y-s.y)*.5,depth=n.k*.073;
    // Once the lens settles, reuse the lacquer and inlay. The moon's
    // reflection, rain, wicks, ribbons and masks are still painted live.
    function woodwork(g){
      g.save();
      // Crimson pleated velvet falls beneath the edge and recedes into black.
      const hem=g.createLinearGradient(cx,cy,cx,cy+ry+rx*.45);
      hem.addColorStop(0,'#0f0403');hem.addColorStop(.65,'#0a0201');hem.addColorStop(1,'#030101');
      g.beginPath();g.ellipse(cx,cy+depth,rx*.99,ry,0,PI,0);g.lineTo(cx+rx*1.05,h+ry);
      g.lineTo(cx-rx*1.05,h+ry);g.closePath();g.fillStyle=hem;g.fill();
      for(let j=0;j<155;j++){
        const a=j*PI/154, x=cx+cos(a)*rx*.99,y=cy+sin(a)*ry+depth;
        const len=h-y+10;if(len<0)continue;
        g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x+sin(j)*9,y+len*.3,x+sin(a*11)*13,y+len*.7,x+cos(a)*12+sin(a*11)*14,y+len);
        g.lineWidth=1+rx*.005*(1+cos(j*.64));g.strokeStyle='rgba(118,37,40,'+(.058+.055*cos(j*.541))+')';g.stroke();
      }
      const wood=g.createLinearGradient(cx-rx,0,cx+rx,0);
      ['#241616','#060507','#532c20','#201011','#733711','#160c0a','#060404','#29191a'].forEach((val,j)=>wood.addColorStop(j/7,val));
      g.fillStyle=wood;g.beginPath();g.ellipse(cx,cy+depth,rx,ry,0,0,PI);
      g.lineTo(cx-rx,cy);g.ellipse(cx,cy,rx,ry,0,PI,TAU);g.fill();
      for(const [d,s,col] of [[1,.9,'#5b3b25'],[.91,1,'#c39752'],[.75,2,'#160809'],[.67,.58,'#ab7d4b'],[.2,.92,'#7c5834']]){
        g.beginPath();g.ellipse(cx,cy+d*depth,rx,ry,0,0,PI);g.strokeStyle=col;g.lineWidth=s;g.stroke()
      }
      g.drawImage(top,cx-rx,cy-ry,rx*2,ry*2);
      const factor=P(0,0,0).k;
      g.save();g.translate(P.cx,P.cy);g.scale(factor,factor*sin(P.height));
      g.rotate(P.orbit);g.drawImage(rosette,-.5,-.5,1,1);g.restore();
      g.save();g.globalCompositeOperation='overlay';
      g.fillStyle='rgba(68,26,0,.523)';
      g.beginPath();g.ellipse(cx,cy,rx,ry,0,0,TAU);g.fill();g.restore();
      g.beginPath();g.ellipse(cx,cy,rx*.968,ry*.968,0,0,TAU);g.clip();
      const stain=g.createLinearGradient(0,cy-ry,0,cy+ry);
      stain.addColorStop(0,'#903f191a');stain.addColorStop(.47,'#07020051');stain.addColorStop(1,'#040203a0');
      g.fillStyle=stain;g.fillRect(0,0,w,h);
      g.restore()
    }
    if(interactive&&Number.isInteger(h)&&(P.focus===0||P.focus===1)){
      const tag=[g.canvas.width,g.canvas.height,w,h,P.focus].join('/');
      if(saved!==tag){
        surface.width=g.canvas.width;surface.height=g.canvas.height;
        const ink=surface.getContext('2d');
        ink.setTransform(g.getTransform());
        woodwork(ink);saved=tag;
      }
      g.save();g.resetTransform();g.drawImage(surface,0,0);g.restore();
    }else woodwork(g);
    g.save();
    g.beginPath();g.ellipse(cx,cy,rx*.968,ry*.968,0,0,TAU);g.clip();
    const mx=cx-rx*.205;
    shine(g,mx,cy-.84*ry,rx*.39,.20,'229,146,79');
    for(let j=0;j<110;j++){
      const u=j/110,x=mx+rx*.062*sin(j*133.07),len=rx*(.02+.11*cos(j*7)**2)*u**.5;
      g.globalAlpha=(.33+.025*sin(t*.73))*(1-u)**2;
      g.strokeStyle='#ffc986';g.lineWidth=.45+.5*sin(j)**2;g.beginPath();g.moveTo(x-len,cy+ry*(u*1.38-.98));g.lineTo(x+len,cy+ry*(u*1.38-.98));g.stroke()
    }
    // A broken image of the moon, interrupted by the grain of the lacquer.
    g.globalAlpha=1;
    const rx0=rx*.061,glint=cy-ry*.364,dx=mx+rx*.04;
    shine(g,dx,glint,rx*.33,.096,'240,165,97');
    for(let i=-39;i<=39;i++){
      const f=i/40,line=Math.sqrt(1-f*f)*rx0;
      const y=glint+f*ry*.13;
      const ripple=.009*rx*sin(i*1.67)*sin(i*.38);
      g.globalAlpha=(.08+.037*sin(i*3.59)+.008*cos(i*2.89+t))*(1-P.focus);
      g.strokeStyle='#ffcc8f';g.lineWidth=ry/347;g.beginPath();
      g.moveTo(dx-line+ripple,y);g.lineTo(dx+line+ripple,y);g.stroke();
    }
    g.restore();
    return P.cy;
  }
  return table;
}
