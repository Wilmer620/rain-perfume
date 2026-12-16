// Coordinates for the hall are relative to the copperplate. Film and interaction
// use the same engravings. No bottle is included in any of the film plates.
function nocturneStudio() {
  const {sin, cos, PI, min, max, abs} = Math;
  const clamp=x=>min(1,max(0,x));
  const ease=(v,a=0,b=1)=>{const x=clamp((v-a)/(b-a));return x*x*(3-2*x)};
  const plates={};
  const ready=Promise.all(['balanced','over','lineguest','wing','blackhost','solo'].map(async name=>{
    const img=new Image();img.src='nocturne/'+name+'.webp';await img.decode();plates[name]=img;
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
  function cut(c,i,x,y,width,progress=1,t=0,living=false){
    const {rect:[l,b,r,d],edge,inner}=nocturneForms[i],w=r-l,h=d-b;
    if(progress<=0||!plates.blackhost)return;
    c.save();c.translate(x-width/2,y-width*h/w/2);c.scale(width/w,width/w);
    c.lineCap=c.lineJoin='round';
    const shift=i===1?.17:i===4?.15:.5,from=w*shift;
    // Each pen starts at its hinge and parts in two. Only the deposited
    // portion of the engraving is visible behind its thread.
    function trace(data,side,level,rate,light){
      const q=data.filter(p=>side*(p[0]-from)>=-3);
      if(side<0)q.reverse();
      const count=Math.floor(rate*q.length);
      if(!count)return;
      const pts=q.slice(0,count).map(p=>[p[0],p[level]]);
      stroke(c,pts,light?'1.4':1,light?'#ffda93':colors[i]);
      if(rate<1){
        const [u,v]=pts.at(-1);shine(c,u,v,20,.8);bead(c,u,v,2.4,'#fff3b9');
      }
    }
    const etched=ease(progress,.23,.86),fill=ease(progress,.6,1);
    c.save();c.globalCompositeOperation='screen';
    if(etched>0){
      if(etched<1){
        const span=w*max(shift,1-shift)*etched;
        c.beginPath();
        for(const dir of [1,-1])for(let q=0;q<=28;q++){
          const yy=h*(dir>0?q/28:1-q/28);
          c.lineTo(from+dir*(span+sin(yy*.029+t)*11*sin(PI*etched)),yy);
        }
        c.closePath();c.clip();
      }
      c.save();c.globalAlpha*=ease(progress,.23,.61);
      // Decree is made of two metal wings pinned together at the nose.
      const open=i===5&&living?.13*(1-ease(progress,.4,.96))+.067*Math.pow(.5+.5*sin(t*3.1),2):0;
      function plate(source){
        if(!open){c.drawImage(source,l,b,w,h,0,0,w,h);return}
        for(const dir of [-1,1]){
          const start=dir===1?w/2-1:0;
          c.save();c.translate(w*.5,h*.873);c.rotate(-dir*open);c.translate(-w*.5,-h*.873);
          c.drawImage(source,l+start,b,w/2+1,h,start,0,w/2+1,h);c.restore();
        }
      }
      plate(i===6?plates.blackhost:plates.lineguest);
      if(i!==6 && fill>0){
        c.globalAlpha*=fill*(living?.41:.52);
        plate(plates.wing);
      }
      c.restore();
    }
    c.restore();
    if(progress<1){
      c.save();c.globalAlpha*=1-ease(progress,.75,1);
      for(const dir of [-1,1]){
        trace(edge,dir,1,ease(progress,.06,.73),true);
        trace(edge,dir,2,ease(progress,.12,.82),false);
        trace(inner,dir,1,ease(progress,0,.54),true);
        trace(inner,dir,2,ease(progress,.11,.64),false);
      }
      c.restore();
    }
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
  const drops=Array.from({length:182},(_,i)=>[i*.618%1,i*.239%1,.6+(i*47%79)/80]);
  function rain(c,w,h,t,power=1,near=false){
    c.save();c.strokeStyle='#ffeac1';c.lineWidth=.66;
    for(const [a,b,z] of drops){
      const x=a*w, y=((b+t*.41*z)%1+1)%1*h;
      const len=h*(near?.048:.029)*z;
      c.globalAlpha=power*(.125+.158*z)*sin(y/h*PI);
      c.beginPath();c.moveTo(x,y);c.lineTo(x+len*.19,y-len);c.stroke();
    }
    c.restore();
  }
  // Reflected fanlight on the lacquer. The rain and the guests share a clock.
  function air(c,w,h,t,wind=0,rainTime=t,storm=0){
    c.save();c.scale(w/1672,h/941);
    for(const x of [144,1528]){
      const breath=.7+.14*sin(t*5.3+x)+.16*cos(t*3-x*1.4);
      const y=103;
      shine(c,x,y,87,.23*breath);
      shine(c,x,y,19,.48*breath);
      c.beginPath();c.moveTo(x-2.5,y+8);
      c.quadraticCurveTo(x-3,y,x+wind*8+2.3*sin(t*7+x),y-9-breath*4);
      c.quadraticCurveTo(x+5,y+6,x-2.5,y+8);c.fillStyle='#ffda8fbd';c.fill();
    }
    c.save();
    c.beginPath();c.arc(836,446,238,PI,2*PI);c.lineTo(1074,920);c.lineTo(598,920);c.closePath();c.clip();
    c.globalAlpha*=.055+.13*storm;c.lineWidth=1;c.strokeStyle='#f4c78a';
    for(const r of [50,61,224,232]){
      c.beginPath();c.arc(836,446,r,PI,2*PI);c.stroke();
    }
    for(let j=0;j<=10;j++){
      const a=PI*j/10;
      stroke(c,[[836+61*cos(a),446-61*sin(a)],[836+224*cos(a),446-224*sin(a)]],1.25,'#f2bf75');
      if(j%2===0)stroke(c,[[836+224*cos(a),450],[836+224*cos(a),883]],.9,'#d1965e');
    }
    c.globalAlpha=1;
    c.translate(598,230);
    rain(c,476,666,rainTime*.69,.27+storm*1.9,true);c.restore();
    for(let k=0;k<32;k++){
      const u=(k*.217+t*.058)%1;
      const j=sin(k*43);
      c.globalAlpha=.31*sin(PI*u)**2;
      stroke(c,[[835+(6+u*149)*j,192+u*213],[833+(30+u*231)*j,192+u*213]],.68,'#ffc570');
    }
    for(let k=0;k<65;k++){
      const u=(k*.61+t*.041)%1;
      c.globalAlpha=.53*sin(PI*u)**2;bead(c,83+(k*137.71)%1510+12*sin(u*8+k),890-755*u,k%8===0?1.15:.59,'#f8c589');
    }
    c.restore();
  }
  // A coupe seen from the ceiling, with its fanlight and engraved laurel rim.
  function glass(c,x,y,s,t,ring){
    c.save();c.translate(x,y);c.scale(s,s);
    c.save();c.beginPath();c.arc(0,0,32.7,0,PI*2);c.clip();
    c.drawImage(plates.solo,1105,144,258,258,-33,-33,66,66);
    c.restore();
    c.beginPath();c.ellipse(0,1.2,30.8,29.2,0,0,2*PI);c.lineWidth=.7;
    c.strokeStyle='#c58545';c.stroke();
    for(let j=0;j<2;j++){
      c.beginPath();c.ellipse(0,7,18+.7*sin(t*4)+j*2,13+ring*3+j*2,.16*sin(t*5),.06,PI-.3);
      c.strokeStyle=j?'#9a2449':'#a53a2f';c.lineWidth=.69;c.stroke();
    }
    if(ring>0)shine(c,22,-20,27,ring);
    c.restore();
  }
  function film(c,w,h,t){
    c.save();c.fillStyle='#080505';c.fillRect(0,0,w,h);
    const size=min(w,h*1.8),pane=ease(t,2.43,3.45);
    if(t<3.48){
      const k=max(w/1670,h/941)*(1+.08*t+5.4*ease(t,1.72,3.64)**2);
      const px=w*(.705-.205*ease(t,1.45,3.42)),py=h*(.443+.057*ease(t,1.6,3.36));
      c.drawImage(plates.balanced,px-1189*k,py-418*k,1670*k,941*k);
      shine(c,px,py,k*108,.19+.08*sin(3*t));
      rain(c,w,h,t,.79,true);
      for(let j=0;j<4;j++){
        const z=(j*.317+.22*t)%1;const pts=[];
        for(let l=0;l<92;l++){
          const v=l/91;
          pts.push([w*(v-.08+.14*z),h*(.87-.45*v+.062*sin(8*v+z*3+j*.22)-z*.09)]);
        }
        c.globalAlpha=.3*sin(z*PI);stroke(c,pts,.58,'#ffd983');
      }
      c.globalAlpha=1;
    }
    if(t>2.43&&t<12.26){
      c.save();c.globalAlpha=pane;
      const stride=ease(t,3.03,6.68),push=ease(t,9.06,12.12);
      const zoom=1+.52*(1-stride)+.62*push;
      // Swing up from the window, settle over all seven seats, then travel to the head.
      c.translate(w*.5,h*(.5-.207*(1-stride)+.217*push));
      c.scale(zoom,zoom);c.rotate(-.086*(1-stride));c.translate(-w*.5,-h*.5);
      c.drawImage(plates.over,0,0,w,h);
      const reverse=ease(t,7.67,8.18);
      const rainT=t<7.8?t:t<8.35?7.8+(t-7.8)*(1-(t-7.8)/.55):7.8-(t-8.35)*1.48;
      c.fillStyle='rgba(9,3,4,'+(.22+.28*ease(t,7.8,9.6))+')';c.fillRect(0,0,w,h);
      if(pane>.88)air(c,w,h,t,sin(t*2.3),rainT,.34+.66*reverse);
      rain(c,w,h,rainT,pane*(.37+reverse*1.08));
      const distant=[3,5,2,4,0,1];
      for(let j=0;j<6;j++){
        const row=j>>1,side=j%2?1:-1,i=distant[j];
        const born=3.19+(.46*(2-row))+(j%2)*.135;
        const leave=ease(t,8.03+row*.21,9.86+row*.21);
        const q=ease(t,born,born+1.74),p=q*(1-leave);
        const sx=w*(.5+side*.245),sy=h*(.362+.239*row);
        const x=sx+side*w*(.034*sin(leave*PI)+.03*(1-q));
        const y=sy-h*(.46*leave**2+.2*(1-q)**2)+.005*h*sin(3*t+i);
        const width=min(w*.148,h*.239);
        if(t>born-.45&&t<10.6){
          const reach=ease(t,born-.45,born+.55)*(1-ease(t,9.36,10.56));
          const thread=1-ease(t,born+.14,born+1.39)+sin(leave*PI);
          if(thread>0){
            c.save();c.globalAlpha=.82*thread;
            for(let r=0;r<4;r++){
              const pts=Array.from({length:54},(_,k)=>{
                const u=k/53*reach;return [x+(1-u)*(side*w*.073+width*.31*sin(7*u+t+r*.13)),y*u-r*2];
              });
              stroke(c,pts,r?.53:1.07,colors[i]);
            }
            c.restore();
          }
        }
        const clink=sin(PI*ease(t,6.02+.09*row,7.74));
        if(p>.002){
          c.save();c.globalAlpha*=min(1,p*4);
          shine(c,x,y,width*.86,.98,'5,1,2');shine(c,x,y,width*.72,.94,'5,1,2');
          c.translate(x,y);c.rotate(side*(.09+.09*clink)+.032*sin(t*2.8+i));
          cut(c,i,0,0,width,p,t,true);c.restore();
        }
        c.save();c.globalAlpha*=1-ease(t,9.63,10.98);
        glass(c,w*(.5+side*(.128-clink*.083)),sy-clink*h*.226*(row-1),size/1410,t,clink);c.restore();
      }
      const g=ease(t,4.92,7.19),lower=ease(t,10.23,11.91);
      const hostWidth=min(w*.259,h*.404);
      const hx=w*(.5-.042*lower),hy=h*(.333+.049*lower);
      if(g>0){
        shine(c,hx,hy,hostWidth*.64,.13);
        c.save();c.globalAlpha*=1-ease(t,11.32,12.16);
        c.translate(hx,hy);c.rotate(.017*sin(t*2.8)*(1-lower));cut(c,6,0,0,hostWidth,g,t,true);c.restore()
      }
      if(t>7.78 && t<9.62){
        const dt=t-7.78;
        for(let j=0;j<4;j++){
          const u=clamp((dt-j*.15)/1.23);
          c.save();c.globalAlpha=.74*sin(u*PI);
          c.beginPath();c.arc(w*.5,h*.599,h*(.018+.58*u),0,PI*2);
          c.lineWidth=.88;c.strokeStyle='#e2b570';c.stroke();c.restore();
        }
      }
      c.restore();
    }
    if(t>2.36&&t<3.58){
      shine(c,w*.5,h*.5,w*.92,.91*sin(PI*ease(t,2.36,3.58)),'255,221,166')
    }
    if(t>11.06){
      c.save();c.globalAlpha=ease(t,11.06,12.18);
      const k=1+.025*ease(t,11.12,14);
      c.translate(w*.5*(1-k),h*.5*(1-k));c.scale(w*k/1672,h*k/941);
      c.drawImage(plates.solo,0,0);
      shine(c,1345,626,35,.56*(1-ease(t,12,13.66)));
      for(let j=0;j<5;j++){
        c.beginPath();c.moveTo(1344+j,622);
        const breeze=sin(t*3.4+j*.24);
        c.bezierCurveTo(1330,456,1482+breeze*31,540,1450+20*breeze,434);
        c.bezierCurveTo(1432,380,1596+24*breeze,404,1496+breeze*63,275-j*9);
        c.strokeStyle='#ffdc9860';c.lineWidth=.68;c.stroke();
      }
      const eye=ease(t,11.91,13.86);
      shine(c,365+685*eye,441-46*sin(PI*eye),41,.61*sin(eye*PI));
      const a=t*3.6;
      c.beginPath();c.ellipse(1234,300,77+sin(a)*1.5,54+4*cos(a),.08*sin(a),.1,PI-.07);
      c.strokeStyle='#c04747ae';c.lineWidth=.84;c.stroke();
      c.restore();
    }
    c.restore();
  }
  return {ready,film,air,cut};
}

