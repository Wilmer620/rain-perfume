// The chased brass is immutable. Only the wick, smoke and pools of light
// are drawn in the animation loop. One local unit is 1/400 of the height.
(() => {
  const {PI,cos,sin,abs} = Math;
  const dark='#251712', brass='#ad8050', edge='#ebc98a';
  let plate;

  function gild(c,p,fill,line=brass,width=.72) {
    if(typeof p==='string')p=new Path2D(p);
    if(fill){c.fillStyle=fill;c.fill(p)}
    if(line){c.lineWidth=width;c.strokeStyle=line;c.stroke(p)}
  }
  function oval(c,x,y,w,h,fill,line,width) {
    const p=new Path2D();
    p.ellipse(x,y,w,h,0,0,2*PI);
    gild(c,p,fill,line,width);
  }
  function light(c,x,y,r,center,mid) {
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,center);g.addColorStop(.31,mid);g.addColorStop(1,'#ffb64a00');
    c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);
  }
  function engrave() {
    const sheet=document.createElement('canvas');
    sheet.width=480;sheet.height=1080;
    const c=sheet.getContext('2d');
    c.scale(3,3);c.translate(80,-45);
    c.lineJoin=c.lineCap='round';
    const metal=w=>{
      const g=c.createLinearGradient(-w,0,w,0);
      for(const [stop,color] of [[0,'#423328'],[.07,'#c79a56'],[.12,'#5a3b22'],[.26,'#392719'],[.43,'#78572e'],[.49,'#d2ac6c'],[.57,'#674728'],[.7,'#281b18'],[.86,'#796045'],[.94,'#c39d62'],[1,'#3a2116']])g.addColorStop(stop,color);
      return g;
    };
    const pen=(path,color=brass,w=.66)=>gild(c,path,null,color,w);
    const shape=(path,fill,line=brass,w)=>gild(c,path,fill,line,w);
    const ring=(y,w,h=2)=>oval(c,0,y,w,h,metal(w),edge,.6);
    const both=fn=>{for(const side of [-1,1]){c.save();c.scale(side,1);fn();c.restore()}};
    function pearls(y,rx,ry,n,r) {
      for(let i=0;i<=n;i++) {
        const a=(i/n-.5)*PI*.967,x=rx*sin(a),z=y+ry*cos(a),s=r*(1-.5*abs(sin(a))**3);
        oval(c,x,z,s,r,'#6b4321',brass,.55);
        oval(c,x-s*.22,z-r*.28,s*.68,r*.51,'#ddbc7c',null);
      }
    }
    function petals(y,n,w,h,reach,breadth) {
      for(let i=n;i>=0;i--) for(const side of i?[1,-1]:[1]) {
        const f=i/n;
        c.save();c.translate(side*f*w,y-f*f*h*.14);
        c.rotate(side*f*reach);c.scale(breadth*(1-f*.36),h*(1-f*.14));
        const p=new Path2D('M0 0 Q-.86 -.36 -.43 -.72 Q-.04 -.91 0 -1 Q.12 -.89 .47 -.72 Q.86 -.36 0 0Z');
        c.fillStyle=i%2?'#4a2f1c':'#332017';c.fill(p);
        c.fillStyle=i%2?'#b98f52':'#997448';
        c.fill(new Path2D('M0 -.96 Q-.04 -.8 -.36 -.7 Q-.78 -.4 0 -.08 Q-.34 -.47 0 -.96'));
        c.restore();
        const outline=new Path2D();
        const m=new DOMMatrix().translate(side*f*w,y-f*f*h*.14).rotate(side*f*reach*180/PI).scale(breadth*(1-f*.36),h*(1-f*.14));
        outline.addPath(p,m);outline.addPath(new Path2D('M0 0 Q.16 -.54 0 -1'),m);
        pen(outline,edge,.52);
      }
    }

    // Reeded base, dark red enamel and a border of alternating palm leaves.
    oval(c,0,389,65,10,'#120d10',brass,1.2);
    ring(386,66,10);ring(384,65,9);
    shape('M-62 384L-57 375Q0 359 57 375L62 384Q0 401 -62 384Z','#380e16');
    pearls(381,60,8,48,1.85);
    ring(376,58,8);ring(373,55,8);
    shape('M-54 372Q-18 365 -12 345H12Q18 365 54 372Q0 389 -54 372',metal(55));
    for(let i=-18;i<=18;i++){
      const f=i/18;
      pen('M'+f*12+' 348 Q'+f*17+' 364 '+f*51+' '+(378-7*f*f),i%2?brass:dark,.58);
    }
    petals(378,7,37,21,.92,7.5);
    ring(351,21,3);ring(346,17,3);

    // Open scrollwork and lyre-shaped branches below the drip pan.
    both(()=>{
      const branch='M9 335 C23 323 20 294 33 281 C54 257 28 243 23 260 C20 273 37 271 32 263';
      pen(branch,dark,5.3);pen(branch,'#9c7241',3.7);pen(branch,'#392216',2.1);pen(branch,edge,.55);
      pen('M13 339 C38 325 16 296 49 281 C61 275 55 266 51 270 Q48 274 53 275',brass,.82);
      shape('M19 315 Q19 303 12 295 Q26 300 19 315 M27 298 Q26 285 17 276 Q31 278 27 298 M31 291 Q39 277 52 280 Q40 288 31 291','#785134',edge,.55);
      pen('M18 338 Q25 346 31 336 T44 336 Q48 343 41 344 Q35 344 39 339');
      pen('M41 278 Q49 243 24 239 Q13 237 15 246 Q17 250 22 247',edge,.54);
      shape('M43 280C42 303 32 296 43 310 C54 296 44 303 43 280','#360a13',brass);
      shape('M43 292Q36 303 43 307 Q45 300 43 292','#ae6842',edge,.43);
      oval(c,43,312,1.65,1.65,edge,dark);
    });
    shape('M-13 346 Q-29 336 -12 319 Q-2 306 -14 273 Q-20 245 -12 226 H12 Q20 245 14 273 Q2 306 12 319 Q29 336 13 346Z',metal(19));
    both(()=>{
      for(let i=0;i<6;i++){
        const f=i/5;
        pen('M'+f*13+' 267 Q'+f*3+' 302 '+f*10+' 319',i%2?edge:dark,.56);
      }
    });
    petals(347,3,9,24,.7,7);
    ring(320,14);ring(315,11);ring(280,14);
    shape('M0 279C-10 276 -27 263 -9 244L0 228L9 244C27 263 10 276 0 279Z','#470f1c',brass,1.2);
    petals(279,3,5,33,.65,9);
    shape('M0 238 Q-10 257 0 268 Q10 257 0 238','#561728',edge,.79);
    pen('M0 246 Q-4 254 0 261','#d59b68',.95);
    ring(240,17);ring(236,20);pearls(235,19,2,15,1.42);
    // Bobeche with open, fluted petals and a double beaded lip.
    shape('M-53 207 Q-40 225 -12 235H12Q40 225 53 207Z',metal(51));
    petals(235,6,19,28,1.02,9);
    ring(209,55,6.6);pearls(209,52,6,36,1.53);ring(206,56,6.5);
    oval(c,0,205,52,5.5,'#251716',brass,.78);
    ring(203,28,4);
    // Thin striae follow the wax and the low relief of the melt line.
    const wax=c.createLinearGradient(-13,0,13,0);
    for(const [s,v] of [[0,'#62432a'],[.1,'#c39d67'],[.25,'#9f7846'],[.53,'#ad8855'],[.8,'#765334'],[1,'#4a2e22']])wax.addColorStop(s,v);
    shape('M-13 62Q-6 56 5 61L13 59V181H-13Z',wax,brass);
    for(let i=-12;i<13;i+=1.6)pen('M'+i+' 63 q-.46 54 .14 112','#38241169',.56);
    shape('M-13 61Q-7 56 2 60Q6 62 13 59L13 75 Q12 82 10 73 Q8 61 6 83 Q4 92 3 82 Q2 66 -2 71 Q-5 80 -7 72 Q-8 66 -13 73Z','#ae895b',edge,.6);
    oval(c,-.7,62,11.7,2.6,'#674325',edge);
    pen('M-9 63Q-1 65 6 62','#e4b875',1.22);
    ring(200,22,3.4);
    shape('M-18 171Q-12 196 -21 200Q0 206 21 200 Q12 196 18 171Z',metal(20));
    petals(203,4,10,28,.48,6.2);ring(176,18);ring(172,20);
    pearls(174,18,1.8,16,1.12);
    return sheet;
  }

  window.chamberLight=function(ctx,x,y,height,t,power=1,wind=0) {
    if(!(height>0))return;
    plate ||= engrave();
    const c=ctx;
    c.save();c.translate(x,y-height);c.scale(height/400,height/400);
    c.drawImage(plate,-80,45,160,360);
    gild(c,'M0 63 Q1 56 -2 51',null,dark,2.4);
    oval(c,-1.9,51,1.4,2,'#e7783b',null);
    if(power>0) {
      const breath=1+.06*sin(t*6.13)+.05*cos(t*9.1)+.025*sin(t*17.4);
      c.save();c.translate(-1.9,55);
      c.globalAlpha*=power;
      c.globalCompositeOperation='screen';
      light(c,0,-18,147*breath,'#ffc16b7d','#f1ad4e2d');
      light(c,0,-13,52*breath,'#fff0b8ce','#ffb54d59');
      c.save();c.beginPath();c.rect(-11,5,26,110);c.clip();
      light(c,0,2,87,'#ffda8dcf','#ffb04f4e');c.restore();
      c.transform(1,0,-.29*wind-.05*sin(t*5.6)-.04*sin(t*3.2),breath*(.24+.76*power),0,0);
      const fire=c.createLinearGradient(0,-53,0,0);
      fire.addColorStop(0,'#ef932b73');fire.addColorStop(.45,'#ffd477');fire.addColorStop(.78,'#fff8c9');fire.addColorStop(1,'#ff732728');
      gild(c,'M0 0 C-18 -9 2 -32 0 -54 C3 -27 16 -13 0 0',fire,null);
      gild(c,'M0 -3 Q-8 -11 1 -35 Q9 -8 0 -3','#fff7d0',null);
      c.restore();
    }
    if(power<1) {
      c.globalAlpha*=1-power;
      for(let j=0;j<6;j++){
        c.beginPath();c.moveTo(-2,51);
        for(let i=1;i<=52;i++) {
          const u=i/52;
          c.lineTo(-2+u*(sin(11*u-2*t+j*.12)*26+sin(5*u-t)*13+wind*58+j),51-u*129);
        }
        const fog=c.createLinearGradient(0,51,0,-78);
        fog.addColorStop(0,'#e5c9a45e');fog.addColorStop(.49,'#d8c9b138');fog.addColorStop(1,'#e5cfaa00');
        c.strokeStyle=fog;c.lineWidth=.86;c.stroke();
      }
    }
    c.restore();
  };
})();
