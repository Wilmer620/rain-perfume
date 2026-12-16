// A river printed in five inks. All positions are in 1000 units of height.
// The same riverbank, branch and bottle registration are used in every exposure.
function riverPress(canvas,bottle){
  "use strict";
  const {PI,sin,cos,abs,min,max,sqrt,exp,pow,atan2,hypot}=Math,TAU=PI*2;
  const H=1000,S=canvas.height/H,W=canvas.width/S,portrait=W<800,square=W<1300;
  const cx=W*(portrait?.50:square?.535:.536),cy=portrait?345:459;
  const ground=portrait?520:719,span=portrait?.47:.7;
  const horizon=ground-(portrait?160:206);
  const ctx=canvas.getContext('2d',{alpha:false,willReadFrequently:true});
  let c=ctx;
  const unit=t=>max(0,min(1,t)),mix=(a,b,t)=>a+(b-a)*t;
  const ease=(t,a,b)=>{const u=unit((t-a)/(b-a));return u*u*(3-2*u)};
  function seeded(seed){return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)}
  const base='#081e24',gold='#d1a568',light='#ffebba';
  const inks=[
    // night sky, low sky, sun, haze, far ink, middle ink, dark ink, water, metal
    ['#103338','#779481','#ffdda6','#f7be9f','#768e7b','#295857','#0c3034','#0e3a3b','#f2c792'],
    ['#061932','#335f75','#c9faf3','#a5c2c3','#4b7e88','#11495b','#061f30','#092e41','#99cfc3'],
    ['#381927','#b8512c','#ffce73','#efb971','#ac5c31','#6d3828','#271926','#451c1b','#ffc36d'],
    ['#14243b','#63859c','#eef2e5','#ced9d8','#89a9b4','#35546a','#0e233b','#163347','#e3ded2'],
    ['#071d28','#2a5753','#fedd9f','#d6a567','#526f5e','#184049','#081e2b','#0c3035','#f6cd84']
  ];
  function reset(){c.setTransform(S,0,0,S,0,0);c.lineJoin=c.lineCap='round'}
  reset();
  function at(x,y,angle,z,draw,alpha=1,sy=z){
    if(alpha<=.001||abs(z)<.0001||abs(sy)<.0001)return;
    c.save();c.translate(x,y);if(angle)c.rotate(angle);c.scale(z,sy);c.globalAlpha*=unit(alpha);draw();c.restore();
  }
  function tint(opacity,draw){if(opacity<=.001)return;c.save();c.globalAlpha*=unit(opacity);draw();c.restore()}
  function line(p,pen,width=.9,fill){
    if(typeof p==='string')p=new Path2D(p);
    if(fill){c.fillStyle=fill;c.fill(p)}
    if(pen){c.lineWidth=width;c.strokeStyle=pen;c.stroke(p)}
    return p;
  }
  function oval(x,y,rx,ry,fill,pen,width=.9,a=0){
    const p=new Path2D();p.ellipse(x,y,max(.01,rx),max(.01,ry),a,0,TAU);
    return line(p,pen,width,fill);
  }
  function shade(g,colors){colors.forEach((ink,i)=>g.addColorStop(i/(colors.length-1),ink));return g}
  function fade(x,y,X,Y,...colors){return shade(c.createLinearGradient(x,y,X,Y),colors)}
  function aura(x,y,r,...colors){return shade(c.createRadialGradient(x,y,0,x,y,r),colors)}
  function rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
  function wash(x,y,r,col){rect(x-r,y-r,2*r,2*r,aura(x,y,r,col,col.slice(0,7)+'00'))}
  function sheet(paint,w=canvas.width,h=canvas.height){
    const card=document.createElement('canvas');card.width=w;card.height=h;
    const old=c;c=card.getContext('2d',{willReadFrequently:true});reset();
    paint();c=old;return card;
  }
  function tooth(){
    const image=c.createImageData(384,384),pixels=image.data,rand=seeded(616);
    for(let j=0;j<pixels.length;j+=4){
      const b=rand();pixels[j]=b>.5?242:26;pixels[j+1]=b>.5?215:21;pixels[j+2]=b>.5?180:28;pixels[j+3]=rand()*28;
    }
    c.putImageData(image,0,0);
  }
  const paper=ctx.createPattern(sheet(tooth,384,384),'repeat');
  const sunX=cx+(portrait?W*.21:W*.15),sunY=horizon-(portrait?154:218);
  // Mountain surfaces are engraved along the grain of the slopes.
  function massif(k,pal,rand){
    const [sky,,,mist,far,middle,dark,,metal]=pal;
    const peak=x=>{
      const u=x/W,bank=abs(u-.53)*2;
      const bald=exp(-((u-.744)**2)/.008);
      return horizon+[-74,-14,44,87][k]-bank*[85,96,136,165][k]
        +[21,37,44,51][k]*sin(u*11+3.7*k)+29*sin(u*20+4.2*k)
        -bald*(k===0?61:20)+11*cos(u*55+1.27*k)+5*sin(u*153+1.63*k)+3*cos(u*288);
    };
    const col=[far,middle,dark,dark][k];
    const skyEdge=new Path2D(),face=new Path2D(),furrows=new Path2D(),high=new Path2D();
    let noise=0;
    for(let x=-10;x<=W+12;x+=1.35){
      noise=.89*noise+rand()*4-2;
      const y=peak(x)+noise;
      if(x< -9){skyEdge.moveTo(x,y);face.moveTo(x,y)}
      else{skyEdge.lineTo(x,y);face.lineTo(x,y)}
      const v=rand(),delta=(v-.5)*21;
      const way=peak(x-3)>peak(x+3)?-1:1,L=(.12+rand()**2)*88;
      const path=v>.73?high:furrows;
      path.moveTo(x,y+rand()*8);
      path.bezierCurveTo(x+delta,y+8,x+way*26,y+L*.5,x+way*(L*.42+delta),y+L);
    }
    face.lineTo(W+14,horizon+300);face.lineTo(-11,horizon+300);face.closePath();
    line(face,null,0,fade(0,horizon-235,0,horizon+90,col,col,k<2?mist:middle));
    c.save();c.clip(face);
    line(furrows,k>1?'#02192359':'#1b2b3240',.63);line(high,metal+'52',.47);
    for(let j=0;j<63;j++){
      const x=rand()*W,y=horizon-220+rand()*289,L=21+rand()**3*156;
      rect(x,y,L,.33+rand()*.8,metal+'28');
    }
    c.restore();
    line(skyEdge,k===3?metal:metal+'b5',k===3?1.27:.68);
    // Clusters of tiny firs only on the nearer slopes.
    if(k<1)return;
    const fir=new Path2D();
    for(let j=0;j<Math.floor(W*.26);j++){
      const x=rand()*W,y=peak(x)+6;
      if(abs(x-cx)<W*.15||sin(x*.042+k)<-.65)continue;
      const n=(.29+rand()**2)*[0,13,18,32][k]*(.74+.33*sin(x*.08));
      fir.moveTo(x,y-n);
      for(const d of [1,-1]){
        for(let t=1;t<=6;t++){
          const u=d>0?t:7-t;
          fir.lineTo(x+d*(.02+.025*u)*n,y-n*(1-u*.163));fir.lineTo(x+d*.008*u*n,y-n*(1-u*.15));
        }
        if(d===1)fir.lineTo(x-.13*n,y);
      }
      fir.closePath();
    }
    line(fir,null,0,col);
  }
  function cloud(x,y,l,pal,rand){
    const p=new Path2D(),h=4+rand()*18;
    p.moveTo(x,y);p.lineTo(x+l*.24,y);
    p.bezierCurveTo(x+l*.38,y-h,x+l*.32,y-h,x+l*.56,y-h*.76);
    p.bezierCurveTo(x+l*.78,y-h*.4,x+l*.59,y,x+l,y);
    p.lineTo(x+l*.57,y+1);p.lineTo(x+l*.6,y+5);p.lineTo(x+l*.08,y+3);p.closePath();
    line(p,pal[8]+'56',.62,pal[3]+'1c');
    rect(x+l*.19,y+7,l*.28,.63,pal[8]+'61');
  }
  function country(season){
    const pal=inks[season],rand=seeded(12873);
    return sheet(()=>{
      const [sky,low,sun,mist,far,middle,dark,water,metal]=pal;
      rect(0,0,W,H,fade(0,0,0,horizon+146,sky,low,mist,sun));
      wash(sunX,sunY,365,sun+'8a');
      for(let j=0;j<32;j++)cloud(rand()*W-108,rand()*horizon,65+rand()**2*380,pal,rand);
      const R=portrait?53:80;
      oval(sunX,sunY,R,R,fade(0,sunY-R,0,sunY+R,'#fff9d9',sun,sun+'90'),light,.69);
      for(const d of [5,8,19])oval(sunX,sunY,R+d,R+d,null,metal+(d===8?'8d':'49'),.55);
      for(let j=0;j<168;j++){
        const a=rand()*TAU,r=sqrt(rand())*(R-1);
        rect(sunX+cos(a)*r-2,sunY+sin(a)*r,rand()*6,.48,'#b5804c50');
      }
      for(let j=0;j<800;j++){
        const x=rand()*W,y=rand()*horizon;
        rect(x,y,rand()*1.87,.38+rand()**3*1.72,metal+'90');
      }
      for(let k=0;k<4;k++){
        massif(k,pal,rand);
        if(k!==3){
          const y=horizon-112+k*35;
          rect(0,y-54,W,131,fade(0,y-54,0,y+77,mist+'00',mist+'6b',mist+'18'));
        }
      }
      // The water reflects broken seams of gold leaf, never an axial beam.
      rect(0,horizon,W,H-horizon,fade(0,horizon,0,H,middle,water,dark,sky));
      const river=new Path2D();
      for(let n=0;n<5700;n++){
        const f=rand(),x=rand()*W,y=horizon+(H-horizon)*f*f;
        const v=(y-horizon)/(ground-horizon),center=mix(sunX,cx,v)+sin(v*TAU)*W*.068;
        const beam=exp(-(((x-center)/(.112*W+24))**2));
        const l=(.59+pow(rand(),5)*46)*(.65+f*.93);
        if(rand()<.36*beam)rect(x,y,l,.54+rand(),n%3?metal+'96':light+'84');
        else if(n%2===0)rect(x,y,l,.4+rand()*.8,n%4?sky+'6a':mist+'3d');
        else{river.moveTo(x,y);river.lineTo(x+l,y)}
      }
      line(river,metal+'34',.5);
      // Two headlands with carved contours.
      for(const side of [-1,1])at(side===1?0:W,horizon,0,side,()=>{
        const l=W*(side===1?.46:.29);
        for(let i=0;i<4;i++){
          const a=l*(1-i*.197),y=i*31;
          const bank=new Path2D();
          bank.moveTo(-2,-78+y);
          bank.bezierCurveTo(a*.31,y-54,a*.43,y-3,a*.76,y+4);
          bank.quadraticCurveTo(a*.86,y+10,a,y+12);
          bank.bezierCurveTo(a*.63,y+25,a*.19,y+39,-2,y+108);bank.closePath();
          line(bank,metal+'b1',.85,fade(0,y-33,0,y+100,i%2?dark:middle,sky));
          c.save();c.clip(bank);
          for(let j=0;j<62;j++){
            const p=new Path2D();
            p.moveTo(-4,y+88-j*2.5);p.quadraticCurveTo(a*.19,y-j,a,y+14-3*j*.25);
            line(p,j%5?metal+'33':metal+'70',j%5?.45:.67);
          }
          c.restore();
        }
      },1,1);
      rect(0,horizon-8,W,19,fade(0,horizon-8,0,horizon+11,mist+'00',mist+'3d',mist+'00'));
    })
  }
  const landscapes=inks.map((_,k)=>country(k));
  const flecks=seeded(165);
  const dust=Array.from({length:720},()=>[flecks(),flecks(),flecks(),flecks(),flecks()]);
  function placePaper(){
    c.save();c.setTransform(1,0,0,1,0,0);c.fillStyle=paper;c.fillRect(0,0,canvas.width,canvas.height);c.restore();
  }
  return {W,H,S,ctx,at,tint,rect,oval,line,shade,fade,aura,wash,ease,unit,mix,seeded,inks,base,gold,light,
    portrait,square,cx,cy,ground,span,horizon,sunX,sunY,landscapes,dust,placePaper,canvas,bottle};
}

