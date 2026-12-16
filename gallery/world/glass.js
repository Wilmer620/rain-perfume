// Common drawing tools for the optical theatre. Coordinates are in CSS pixels.
const Glass = (() => {
  const PI=Math.PI, TAU=2*PI, {sin,cos,pow,abs,max,min}=Math;
  const palette=[
    ['#250c20','#a9133b','#ff5774','#ffd2ab'],
    ['#321226','#cf481b','#ff942d','#ffe5a2'],
    ['#371b19','#ce8814','#ffcc36','#fffad2'],
    ['#051e23','#137355','#5aba69','#daf4a0'],
    ['#031b31','#02768a','#42d5d8','#befffa'],
    ['#090e32','#243f98','#5283eb','#c1dcff'],
    ['#1b0c32','#603786','#bc78f4','#f6cdef'],
    ['#252244','#695384','#a29ce2','#f2eafe']
  ];
  const clamp=x=>max(0,min(1,x)), mix=(a,b,k)=>a+(b-a)*k;
  function ease(t,a=0,b=1){let x=clamp((t-a)/(b-a));return x*x*(3-2*x)}
  function fit(canvas,cap=2150){
    const w=canvas.clientWidth,h=canvas.clientHeight;
    const d=min(devicePixelRatio,2,cap/max(w,h));
    canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);
    canvas.getContext('2d').setTransform(d,0,0,d,0,0);
    return {w,h,d};
  }
  function surface(w,h,d=1){
    const canvas=document.createElement('canvas');
    canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);
    canvas.getContext('2d').scale(d,d);return canvas;
  }
  let optics;
  function pen(canvas){
    const c=canvas.getContext('2d');
    c.lineJoin='round';c.lineCap='round';
    function group(draw,x=0,y=0,k=1,angle=0,a=1){
      if(a<=0||!k)return;
      c.save();c.translate(x,y);if(k!==1)c.scale(k,k);if(angle)c.rotate(angle);
      if(a!==1)c.globalAlpha*=min(a,1);
      draw();c.restore();
    }
    function radial(n,draw,offset=0){
      for(let i=0;i<n;i++)group(()=>draw(i),0,0,1,offset+TAU*i/n);
    }
    function halves(draw){for(const d of [-1,1]){c.save();c.scale(d,1);draw(d);c.restore()}}
    function ramp(g,stops){
      stops.forEach((s,i)=>Array.isArray(s)?g.addColorStop(...s):g.addColorStop(i/(stops.length-1),s));return g;
    }
    const grad=(x,y,u,v,...stops)=>ramp(c.createLinearGradient(x,y,u,v),stops);
    const sun=(x,y,r,...stops)=>ramp(c.createRadialGradient(x,y,0,x,y,r),stops);
    function paint(p,f,s,b){
      if(f){c.fillStyle=f;c.fill(p)}
      if(s&&b>0){c.strokeStyle=s;c.lineWidth=b;c.stroke(p)}
    }
    function draw(d,f,s,b=1){
      let p=d;
      if(typeof d==='string')p=new Path2D(d);
      else if(Array.isArray(d)){p=new Path2D();p.moveTo(d[0],d[1]);for(let i=2;i<d.length;i+=2)p.lineTo(d[i],d[i+1])}
      paint(p,f,s,b);
    }
    function oval(x,y,r,h,f,s,b=1){
      const p=new Path2D();p.ellipse(x,y,r,h,0,0,TAU);paint(p,f,s,b);
    }
    function glow(x,y,r,rh,col,a=1){
      if(a<=0||r<=0||rh<=0)return;
      group(()=>{
        c.scale(1,rh/r);
        c.fillStyle=sun(0,0,r,col+'df',col+'56',col+'13',col+'00');
        c.fillRect(-r,-r,2*r,2*r);
      },x,y,1,0,a);
    }
    function glint(x,y,r,col='#ffedba',a=1){
      if(a<.003||r<.01)return;
      group(()=>{
        glow(0,0,65,33,col,.78);
        draw('M-100 0 C-2 -1 -2 -1 0 -53 C2 -1 2 -1 100 0 C2 1 2 1 0 53 C-2 1 -2 1 -100 0','#fffbe8');
        glow(0,0,15,15,'#ffffff');
      },x,y,r/100,0,a);
    }
    const gold=grad(-120,-190,125,192,'#805322','#fce08d','#a46429','#fff8cb','#dca859','#9c622e','#fbe3a8');
    function metal(x,y,u,v){return grad(x,y,u,v,'#49263a','#a57138','#ffecb2','#b17a36','#fff6ce','#b4834a','#553245')}
    function jewel(x,y,w,h,tone='#d19349',shine='#fff6bc'){
      draw([x,y-h,x+w,y,x,y+h,x-w,y,x,y-h],tone,shine,.9);
      draw([x,y-h,x,y+h,x-w,y],'#fff8cd5c');
      draw([x-w,y,x,y+h,x+.25*w,y],'#4b1c406a');
      draw([x,y-h,x+.6*w,y-.35*h,x-.5*w,y-.31*h],'#ffffffe0');
    }
    function leaf(x,y,X,Y,width,f,s='#f7d493',b=.86){
      const u=(X+x)/2,v=(Y+y)/2,t=width/Math.hypot(X-x,Y-y),dx=(Y-y)*t,dy=(x-X)*t;
      const p=new Path2D();p.moveTo(x,y);p.quadraticCurveTo(u+dx,v+dy,X,Y);p.quadraticCurveTo(u-dx,v-dy,x,y);
      paint(p,f,s,b);draw([x,y,X,Y],null,s,b*.68);
    }
    function dust(t,w,h,n,col='#fff0bb'){
      for(let i=1;i<=n;i++){
        const a=i*.618034%1,depth=i*.32892%1;
        const x=w*a+sin(t*.47+i)*9,y=h*(1-(i*i*.21776+t*.026*(depth+.2))%1);
        const k=sin(i*168.72+t*2)*.35+.51;
        if(i%13===0)glint(x,y,4+k*9,col,k);
        else{c.fillStyle=col;c.save();c.globalAlpha*=k;c.beginPath();c.arc(x,y,.35+1.25*depth**4,0,TAU);c.fill();c.restore()}
      }
    }
    // A cut double-ended crystal. Each face samples a different part of the
    // underlying drawing. Back and front facets travel in opposite directions.
    function crystal(r,turn,back,ox,oy,unit,tint){
      if(optics===undefined){
        try{optics=location.protocol==='file:'?null:createOptics()}catch{optics=null}
      }
      if(optics&&optics(c,r,turn,back,ox,oy,unit))return;
      // Retain a translucent 2D cut when hardware acceleration is unavailable.
      const points=[],faces=[];
      function vertex(x,y,z){
        const X=x*cos(turn)+z*sin(turn),Z=z*cos(turn)-x*sin(turn),k=4.5/(4.5-Z);
        return {x:(X*.979-y*.202)*k*r,y:(y*.979+X*.202)*k*r,z:Z};
      }
      for(let i=0;i<7;i++){
        const a=i*TAU/7;
        for(const side of [-1,1])points.push(vertex(.65*cos(a),side*(.55+.075*sin(3*a)),.65*sin(a)));
      }
      points.push(vertex(.06,-1.13,.02),vertex(-.04,1.15,0));
      const face=(i,j,k)=>faces.push([points[i],points[j],points[k]]);
      for(let i=0;i<14;i+=2){
        const j=(i+2)%14;
        face(14,i,j);face(i,j,i+1);face(i+1,j,j+1);face(15,i+1,j+1);
      }
      const z=f=>f[0].z+f[1].z+f[2].z;
      faces.sort((a,b)=>z(a)-z(b));
      for(const [a,b,d] of faces){
        const p=new Path2D();p.moveTo(a.x,a.y);p.lineTo(b.x,b.y);p.lineTo(d.x,d.y);p.closePath();
        const light=(a.z+b.z+d.z)/3;
        const color=light<0?'#6275a6':tint;
        const sx=(a.x+b.x+d.x)/3,sy=(a.y+b.y+d.y)/3;
        group(()=>{
          c.clip(p);
          if(back){
            c.globalAlpha*=.87;
            c.translate(sx*.46,sy*.24);c.rotate(.44*(a.z-d.z));
            c.scale((a.z>b.z?-1:1)*1.4,1.22);
            c.drawImage(back,-ox*unit,-oy*unit,back.width*unit,back.height*unit);
          }
        });
        const f=grad(a.x,a.y,d.x,d.y,'#ffffff81',color+'28','#fcfaff11',light>0?'#999fcc53':'#37416a70');
        paint(p,f,'#5960877a',1.2);
        group(()=>{
          c.clip(p);
          draw([a.x,a.y,b.x,b.y,d.x,d.y],null,'#fff9f484',1.1);
          draw([a.x,a.y,sx,sy,d.x,d.y],'#fffffd30','#fffdef8c',.7);
        });
        draw([a.x,a.y,b.x,b.y],null,'#fff8eb',.94);
      }
      for(const p of points)if(p.z>0)glint(p.x,p.y,r*.12,'#fffdea',.36);
    }
    return {c,group,radial,halves,grad,sun,draw,oval,glint,glow,gold,metal,jewel,leaf,dust,crystal};
  }
  return {PI,TAU,clamp,mix,ease,fit,surface,pen,palette};
})();
