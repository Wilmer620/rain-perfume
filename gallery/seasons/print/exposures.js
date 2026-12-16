// Under one flowering bough — camera, weather, and the river of scent.
// No text is burnt into the film. Paint the clean collection prints with still().
function seasonStory(canvas,bottle){
  "use strict";
  const P=riverPress(canvas,bottle);
  const {W,H,S,ctx:c,at,tint,rect,oval,line,fade,aura,wash,ease,unit,mix,seeded,inks,base,gold,light,
    portrait,square,cx,cy,ground,span,horizon,sunX,sunY,landscapes,dust,placePaper}=P;
  const {leaf,petal,blossom,bough,flake}=riverTree(P);
  const {PI,sin,cos,min,max,pow,abs,hypot,atan2}=Math,turn=PI*2;
  const Z=portrait?.699:square?.91:1.03;
  const mark=portrait?W*.70:W*.698,markY=portrait?127:180;
  const width=1122/1402*span*H,height=span*H;
  const box=[cx-.486185383*width,cy-height*.5,width,height];
  const duration=12.4;
  const screen=new Path2D();screen.rect(0,0,W,H);
  // A Bézier describes the actual filament embedded in the edition bottle.
  function wire(){
    const p=new Path2D();
    p.moveTo(562,1159);p.bezierCurveTo(425,863,488,792,585,599);
    p.bezierCurveTo(654,462,583,446,530,365);
    p.quadraticCurveTo(484,304,557,184);
    return p;
  }
  function surface(x,y,r,strength,ink){
    if(strength<.01)return;
    tint(strength,()=>{
      for(let j=0;j<6;j++){
        const R=r*(1-j*.066);
        const p=new Path2D(),a=j*1.96+r*.004;
        p.ellipse(x,y,R,.167*R,0,a,a+(j===0?6.24:2.16+j*.48));
        line(p,j%2?ink:'#fff1c3',j===0?1.36:.82);
      }
    });
  }
  function cranes(x,y,size,t,ink){
    for(let j=0;j<6;j++){
      const a=t*3.6+j*2.38;
      at(x+j*size*57,y+(-29+22*abs(j-2)+11*sin(a*.49))*size,-.12+.049*sin(a),size*(j%3?.64:1),()=>{
        const up=sin(a);
        for(let k=0;k<2;k++){
          const h=(k?1:-1)*(.34+up*.73);
          at(0,0,k?-.6:.26,1,()=>{
            line('M-6 1 Q-2 -17 18 -24 Q9 -16 6 -1 Z',ink,.77,k?'#aec4b9':'#ffeed4');
            line('M5 -3 Q9 -15 18 -24 L11 -11 L15 -15 L6 -1Z',null,0,ink);
          },1,h);
        }
        line('M27 3 L5 2 C-7 6 -10 3 -13 0 Q-20 -6 -22 -2 L-31 0 L-22 -4 Q-18 -8 -10 -3 L11 0Z',ink,.56,'#fff3d2');
        oval(-21,-4,2.3,1.14,'#b74325');
      });
    }
  }
  function dragonfly(t,alpha){
    const u=unit((t-2.93)/2.52),s=ease(t,3.08,4.02);
    const x=W*(1.11-.59*s-.74*ease(t,4.45,5.5))+.03*W*sin(9*u);
    const y=H*(.46+.147*sin(u*7)+.092*sin(11*u+.5));
    at(x,y,.94+.46*cos(7*u),Z*(.84+.41*sin(PI*u)),()=>{
      for(const d of [-1,1])for(const front of [0,1]){
        at(0,front?1:8,front?-.22*d:.19*d,d*(.78+.21*sin(39*t)),()=>{
          const wing=line('M2 0 Q27 -13 72 -14 Q98 -14 92 -7 C72 9 31 7 2 0Z',light,.92,fade(0,0,86,-7,'#93e7d88e','#faf0b140','#c5e7f699'));
          c.save();c.clip(wing);
          for(let j=0;j<26;j++)line('M4 -1 Q'+(j*2)+' -2 '+(17+j*3.8)+' '+(j%2?-16:14),'#fdedb98b',.41);
          c.restore();
          line('M65 -13 L78 -14 L75 -10 L63 -10Z',null,0,'#725331');
        },.88,1);
      }
      line('M0 -12 Q3 19 4 62','#182931',5);line('M-1 -11 Q1 19 3 62','#d7ac62',2.36);
      for(let j=0;j<8;j++)oval(1+j*.38,11+j*6,2.35,1.18,'#152f39');
      oval(0,0,5.9,13,'#215e60',gold,1.65);oval(0,-13,7.2,4.31,'#253435',light,1.13);
      line('M-2 -10 L-2 4',light,1.14);
    },alpha);
  }
  function weather(t,rain,frost,petals,amber){
    const drift=sin(t*1.76);
    const lines=new Path2D(),fine=new Path2D();
    for(let j=0;j<dust.length;j++){
      const [a,b,d,k,v]=dust[j],speed=.257+d*.59;
      if(rain>.02&&j<390){
        const y=(a+t*speed)%1*1100-64,x=b*(W+147)-.076*y+drift*11;
        const p=j%4?fine:lines;
        p.moveTo(x,y);p.lineTo(x-1.2-3*d,y+6+d*d*51);
      }
      if(frost>.01){
        const y=((a+t*(.037+d*.109))%1)*1090-37,x=((k+t*.057)%1)*(W+150)-67+sin(v*7+t*2.3)*41;
        const r=.4+d**3*3.84;
        tint(frost*(.32+.61*v),()=>{
          if(j%67===0)at(x,y,2*t+a,1,()=>flake(7+8*b));
          else oval(x,y,r,r*.81,'#fbf8ed');
        });
      }
      if(j<140){
        const y=((a+(.11+.11*d)*t)%1)*1220-140;
        const x=((b+.14*t+.07*sin(k*4+t))%1)*(W+210)-110;
        if(petals>.03)at(x,y,d*turn+t*(v-.45)*4,.088+.34*v*v,()=>petal(0,j),petals*(.54+.44*k),(.07+.25*d)*cos(t*2+a*18));
        if(amber>.03&&j<74)at(W-x,y,j+2.44*t,.083+k*.43,()=>leaf(2),amber*(.36+.64*v),(.14+.38*k)*cos(j+t*3.1));
      }
    }
    if(rain>.02)tint(rain,()=>{line(lines,'#f8eac683',1.04);line(fine,'#c8e6e88a',.46)});
  }
  // A continuous ribbon widens and narrows with each breath. Short
  // individual strands carry the highlights and keep the centre clear.
  function perfume(t,q,energy,shade){
    if(energy<=.01)return;
    const width=W*(portrait?.58:.62);
    for(let j=-11;j<=11;j++){
      const p=new Path2D(),u=(j+11)/22;
      for(let i=0;i<=76;i++){
        const a=i/76;
        const b=a*2-1,k=a*PI;
        const x=cx+b*width,y=ground-55+94*b+sin(2.6*t+6*b)*31-17*cos(8*b-t)+q*b*b*123;
        const d=j*(1.89+1.61*cos(k*6+t*2))+.25*j*j*sin(5*k-2*t);
        p.lineTo(x,y+d);
      }
      const g=fade(0,0,W,0,shade+'00',shade+'cf','#fff7d3',shade+'48',shade+'00');
      tint(energy*(j%6?.19:.62),()=>line(p,g,j%6?.52:1.36));
    }
  }
  function pinpricks(t,lit){
    c.save();c.globalCompositeOperation='lighter';
    for(let j=0;j<189;j++){
      const [a,b,d,k,v]=dust[j];
      const x=(a*W+35*sin(d*9+t)),y=(b*943+38*cos(v*5+t*1.21));
      c.globalAlpha=lit*(.17+.58*k)*(.56+.44*sin(t*3+v*11));
      oval(x,y,.46+1.68*d*d,.66+d,'#ffc577');
    }
    c.restore();
  }
  function shadeEdges(mode){
    const v=c.createRadialGradient(cx,cy,136,cx,cy,max(W*.646,735));
    v.addColorStop(0,'#01151a00');v.addColorStop(.51,'#0214250a');v.addColorStop(1,'#020f1cb6');
    rect(0,0,W,H,v);
    tint(mode,()=>{
      if(!portrait)rect(0,0,W*.52,H,fade(0,0,.52*W,0,'#021823e3','#031925ab','#06182400'));
      rect(0,0,W,144,fade(0,0,0,144,'#03121b99','#03121b00'));
      rect(0,ground-11,W,H-ground+11,fade(0,ground-11,0,944,'#02141d00','#03141da8','#02141cef'));
    });
  }
  function bankPlants(s,t){
    for(const d of [-1,1]){
      const kind=d===1?s:s===4?0:s;
      at(d<0?0:W,ground+(portrait?148:119),0,-d*Z,()=>{
        const random=seeded(337);
        for(let j=0;j<28;j++){
          const x=12+random()*211,tip=x*(random()-.26),y=-(68+random()**1.58*248);
          const tipAngle=atan2(tip-x,-y);
          const p=new Path2D();p.moveTo(x,104);p.quadraticCurveTo(x-36,y*.65,tip,y);
          line(p,j%2?'#1f4842':'#0a232d',random()*2+1);
          line(p,inks[kind][8]+'a6',.58);
          if(kind===3)continue;
          at(tip,y,tipAngle,random()*.66+.45,()=>leaf(kind),.71);
          if(j%3===0&&kind!==1)at(tip,y,j*2.14,.36+.41*random(),()=>blossom(kind,j,1));
        }
      },.85,Z);
    }
  }
  function vista(s,t,scale,pan,pitch,alpha=1){
    tint(alpha,()=>{
      c.save();
      c.translate(W*.5+pan,H*.5+pitch);c.scale(scale,scale);
      c.drawImage(landscapes[s],-W*.5,-H*.5,W,H);c.restore();
    });
  }
  function perfumeLight(t,s,mode){
    const ink=inks[s][8];
    tint(mode,()=>{
      wash(cx,cy+46,portrait?206:359,ink+'4b');
      oval(cx,ground+3,portrait?104:165,portrait?8.4:14,'#020d19b3');
      for(const [r,k] of [[119,.71],[164,.47],[218,.23]])surface(cx,ground,portrait?r*.64:r,k,ink);
    });
  }
  function exhibitTree(s,t){
    at(mark,markY,-.055,Z,()=>bough(t,s,true));
    if(!portrait){
      at(-95,158,.05,-.53,()=>bough(t,s,true),.41,.53);
    }
    bankPlants(s,t);
  }
  function still(s){
    vista(s,12,1,0,0);exhibitTree(s,12);
    perfume(12,-.4,.62,inks[s][8]);perfumeLight(12,s,1);
    shadeEdges(1);placePaper();
  }
  // One leaf crosses the focal plane. Its fall ends at the exact
  // centre of the first ripple, from which the winter print is exposed.
  function fall(t){
    const v=ease(t,5.91,7.72),a=1-v;
    const x=mix(W*.296,cx,v)+sin(v*turn)*W*.127;
    const y=mix(H*.315,ground,v)+sin(v*PI*3)*29;
    if(t>5.91&&v<1){
      const wake=new Path2D();
      for(let j=0;j<=90;j++){
        const n=max(0,v-(1-j/90)*.43);
        const X=mix(W*.296,cx,n)+sin(n*turn)*W*.127,Y=mix(315,ground,n)+sin(n*PI*3)*29;
        wake.lineTo(X,Y);
      }
      tint(sin(v*PI)*.72,()=>line(wake,'#ffcf73',1.22));
    }
    if(t<7.95)at(x,y,-1.38+v*5.7,1.23*Z,()=>leaf(2),ease(t,5.78,6.07)*(1-ease(t,7.69,7.92)),Z*(.82+.52*cos(10*v))*(1-.74*v));
    if(t>7.67)for(let j=0;j<3;j++){
      const age=t-7.67-.092*j;
      if(age>0)surface(cx,ground,6+age*359,(1-ease(age,.21,1.02))*.89,gold);
    }
  }
  function winter(t,scale,pan,pitch){
    const v=ease(t,7.68,8.72);if(!v)return;
    if(v===1){vista(3,t,scale,pan,pitch);return}
    const rx=(W+928)*v,ry=(ground+172)*v;
    c.save();
    const p=oval(cx,ground,rx,ry,null,light,2.75);
    c.clip(p);vista(3,t,scale,pan,pitch);c.restore();
    for(let j=1;j<=4;j++)oval(cx,ground,rx+j*7,ry+j*5,null,j%2?'#eaf6eea1':'#cb9c62aa',.84);
  }
  function fold(t){
    const v=ease(t,2.11,3.27);
    if(v>0&&v<1){
      // The detached petals cross the lens at different distances.
      for(let j=0;j<4;j++){
        const f=unit(v*1.44-.139*j);
        const r=Z*(5.3+sin(PI*f)*(j===2?14:6));
        at(W*(1.44-1.96*f),H*(.28+j*.23+.19*sin(5*f+j)),.4-2*f,r,()=>petal(0,j),sin(f*PI)**.7,r*1.29);
      }
    }
    const flip=ease(t,4.73,5.92);
    if(flip>0&&flip<1){
      at(W*(-.18+flip*1.59),H*(.8+.42*sin(flip*PI)),.1-1.18*flip,11*Z,()=>{
        leaf(flip>.53?2:1);
        const sky=new Path2D('M0 0 C-13 -12 -21 -29 -14 -49 Q-10 -62 0 -78 C3 -66 18 -59 18 -36 C18 -19 6 -9 0 0Z');
        c.clip(sky);
        rect(-24,-97,48,110,fade(-9,-90+flip*90,5,-68+flip*90,'#fc9b2f00','#ffe8a9a6','#d5612300'));
      },sin(PI*flip)**.57,(9+6*sin(flip*PI))*Z);
    }
  }
  function descend(t){
    const u=ease(t,9.01,10.49);
    if(!u)return;
    const x=cx+(1-u)*(sin(u*8)*67+W*.14),y=45+(ground-45)*u;
    at(x,y,u*PI*.71,.94,()=>flake(15+42*sin(PI*u)),1-ease(u,.86,1));
    tint(1-ease(t,10.27,10.54),()=>wash(x,y,63,'#fff5c7b3'));
    if(u>.95){
      const a=ease(t,10.33,11.24);
      surface(cx,ground,11+338*a,1-a,light);
    }
  }
  function seal(t){
    const lightUp=ease(t,10.22,11.68),show=ease(t,10.56,11.92);
    if(t<10.12)return;
    const w=width,h=height;
    const [x,y]=box;
    // Gold follows the actual S seam. It travels up the glass from
    // the lake and disappears into the fine edge of the metal stopper.
    if(show>0){
      c.save();c.globalAlpha=show;
      const top=ground-(ground-y)*ease(t,10.45,11.69);
      c.beginPath();c.rect(0,top,W,H);c.clip();
      c.drawImage(bottle,...box);
      c.restore();
    }
    at(x,y,0,w/1122,()=>{
      const p=wire();
      c.save();c.setLineDash([1080*lightUp,1600]);
      for(const [col,weight] of [['#ffd38328',22],['#ffdb9372',9],['#fff5d4',2.7]])line(p,col,weight);
      c.restore();
    },(1-ease(t,11.4,12.23))*ease(t,10.15,10.52),h/1402);
    const rise=ease(t,10.34,11.74);
    const glintX=cx+25*sin(6*rise-2.6)*sin(PI*rise),glintY=ground-height*.7418*rise;
    tint((1-ease(t,11.66,12.26))*ease(t,10.12,10.42),()=>{
      wash(glintX,glintY,91,'#ffe6a4cf');
      for(let j=0;j<13;j++){
        const path=new Path2D();
        for(let k=0;k<=72;k++){
          const f=k/72,q=f*rise;
          const X=cx+sin(8*q-1.64)*.04*w+(1-f)*(j-6)*11*sin(PI*f)+sin(PI*q)*sin(8*q+t+j*.08)*36;
          path.lineTo(k===72?glintX:X,ground-q*height*.7418);
        }
        line(path,j%3?'#ffe1a464':'#fff4c3',j%3?.78:1.3);
      }
    });
  }
  function draw(t){
    const panOut=ease(t,.59,2.79),summer=ease(t,2.41,3.11),falling=ease(t,4.97,5.64);
    const part=ease(t,5.56,7.79),wintering=ease(t,7.61,8.77);
    const settle=ease(t,9.25,11.33),end=ease(t,10.14,11.64);
    const zoom=1+.293*(1-panOut)+.115*summer-.093*part+.108*sin(wintering*PI);
    const scale=1+(zoom-1)*(1-settle);
    const pan=W*(.048*(1-panOut)-.043*summer+.045*part)*(1-settle);
    const pitch=(29*(1-panOut)-29*summer+34*part)*(1-settle);
    if(end>=1){
      still(4);
    }else{
      const s=falling>.5?2:summer>.5?1:0;
      if(summer<1)vista(0,t,scale,pan,pitch);
      if(summer&&falling<1)vista(1,t,scale,pan,pitch,summer);
      if(falling&&wintering<1)vista(2,t,scale,pan,pitch,falling);
      winter(t,scale,pan,pitch);
      if(end)vista(4,t,1,0,0,end);
      const ax=mix(W*(.47-.19*panOut+.105*summer-.089*falling+.052*part),mark,settle);
      const ay=mix(487-191*panOut-121*summer+146*falling-179*part+58*wintering,markY,settle);
      const close=portrait?3.28:4.57;
      const z=mix(Z*(1.12+.13*summer-.21*part+.24*wintering)+close*(1-panOut),Z,settle);
      const ang=mix(-.14+.19*panOut-.14*summer+.07*falling+.03*sin(2*t),-.055,settle);
      if(t>7.91)tint(ease(t,7.91,8.5)*(1-end),()=>cranes(W*(.84-.23*(t-7.91)),horizon-117,1.02*Z,t,'#18303b'));
      if(t<10.02)weather(t,(1-ease(t,1.55,2.36))*.72+.55*summer*(1-falling),0,0,0);
      at(ax,ay,ang,z,()=>bough(t,s),1-end);
      if(end>0)tint(end,()=>exhibitTree(4,12));
      if(t<8.85)fall(t);
      if(t<5.62)dragonfly(t,ease(t,3.05,3.56)*(1-ease(t,4.95,5.57)));
      weather(t,0,ease(t,7.74,8.82)*(1-ease(t,9.69,11.25)),ease(t,1.31,2.41)*(1-ease(t,2.61,3.62)),ease(t,5.27,5.92)*(1-ease(t,6.8,7.81)));
      if(t<6)fold(t);
      const scent=ease(t,.67,1.8)*(1-ease(t,2.71,3.53))+.83*ease(t,3.9,4.66)*(1-ease(t,5.38,6.21))
        +.8*ease(t,6.49,7.21)*(1-ease(t,7.53,8.78));
      perfume(t,.8,.49*scent,inks[s][8]);perfume(12,-.4,.62*end,inks[4][8]);perfumeLight(12,4,end);
      if(t>9.01&&t<10.56)descend(t);
      shadeEdges(end);
      placePaper();
    }
    pinpricks(t,.85*(1-ease(t,11.55,12.31)));
    seal(t);
  }
  return {duration,draw,still};
}

