// Silk follows the contours of the original engravings. The image plates stay
// intact throughout: the only travelling geometry is a pair of gilt threads.
(() => {
  'use strict';
  const {abs,min,max,PI,sin,cos,hypot}=Math;
  const clamp=v=>max(0,min(1,v)),lerp=(a,b,t)=>a+(b-a)*t;
  const ease=(x,a,b)=>{const q=clamp((x-a)/(b-a));return q*q*(3-2*q)};
  const tone=['#ffcfb2','#bcbaca','#ffc26c','#efb9c9','#dbedb6','#ff965f','#dfba79'];
  const memory=new WeakMap(),N=164;
  function contour(image,box) {
    if(memory.has(image))return memory.get(image);
    const n=272,source=document.createElement('canvas');
    source.width=source.height=n;
    const c=source.getContext('2d',{willReadFrequently:true});
    let pixels;
    try{
      if(box)c.drawImage(image,box.l,box.t,box.r-box.l,box.b-box.t,0,0,n,n);
      else c.drawImage(image,0,0,n,n);
      pixels=c.getImageData(0,0,n,n).data;
    }catch{} // Opaque local-file origins use an approximate silhouette.
    function edge(j,dir){
      for(let i=0;i<n;i++){
        const k=dir===1?n-1-i:i;
        const at=box?j*n+k:k*n+j;
        if(pixels&&pixels[at*4+3]>52)return (k+.5)/n-.5;
      }
      const u=(j+.5)/n;
      if(!pixels){
        if(box)return dir*(u<.115?.184:u<.253?.119:max(.21,.50*Math.sqrt(max(0,1-((u-.615)/.393)**2))));
        return dir*.431*Math.sqrt(max(0,1-((abs(u-.5)-.247)/.258)**2));
      }
      return null;
    }
    const lines=[-1,1].map(dir=>{
      const raw=Array.from({length:n},(_,j)=>edge(j,dir));
      const start=raw.findIndex(v=>v!==null);
      for(let j=0;j<n;j++)raw[j]??=raw[j-1]??raw[start]??0;
      const reach=box?2:5;
      return raw.map((v,j)=>{
        let avg=0;
        for(let k=1-reach;k<reach;k++)avg+=raw[max(0,min(n-1,j+k))]*(reach-abs(k));
        return avg/reach**2;
      });
    });
    // Traverse each wing from the bridge, around the temple, back to the
    // crest. Traverse the bottle from the centre of its foot to its stopper.
    const sides=[-1,1].map((dir,side)=>{
      const list=[];
      if(box){
        list.push([0,.5]);
        for(let j=n-1;j>=0;j--)list.push([lines[side][j],(j+.5)/n-.5]);
        list.push([0,-.5]);
      }else{
        for(let i=0;i<n/2;i++){
          const j=side?n/2+i:n/2-1-i;
          list.push([(j+.5)/n-.5,lines[1][j]]);
        }
        for(let i=n/2-1;i>=0;i--){
          const j=side?n/2+i:n/2-1-i;
          list.push([(j+.5)/n-.5,lines[0][j]]);
        }
      }
      const aspect=box?(box.r-box.l)/(box.b-box.t):image.width/image.height;
      const lens=[0];
      for(let i=1;i<list.length;i++){
        const [a,b]=list[i-1],[x,y]=list[i];
        lens.push(lens[i-1]+hypot((x-a)*aspect,y-b));
      }
      let j=1;
      return Array.from({length:N+1},(_,i)=>{
        const d=lens[lens.length-1]*i/N;
        while(j<list.length-1&&d>lens[j])j++;
        const t=(d-lens[j-1])/(lens[j]-lens[j-1]||1);
        return list[j-1].map((v,k)=>lerp(v,list[j][k],t));
      });
    });
    memory.set(image,sides);
    return sides;
  }

  // Feather the colour across the entire glass. Its neck and base are already
  // legible together when the warm enamel starts to emerge.
  const layer=document.createElement('canvas'),ink=layer.getContext('2d');
  function colour(ctx,image,box,w,h,p) {
    if(p<=.40)return;
    if(p>=.935){
      ctx.drawImage(image,box.l,box.t,box.r-box.l,box.b-box.t,-w/2,-h/2,w,h);
      return;
    }
    const radius=1.7;
    const W=Math.ceil(w*radius),H=Math.ceil(h*radius);
    if(layer.width!==W||layer.height!==H){layer.width=W;layer.height=H}
    ink.clearRect(0,0,W,H);
    ink.drawImage(image,box.l,box.t,box.r-box.l,box.b-box.t,0,0,W,H);
    const glaze=ink.createLinearGradient(.68*W,0,.32*W,H);
    for(let j=0;j<=12;j++){
      const v=j/12;
      const a=.21*ease(p,.40,.62)+.79*ease(p,.49-.07*v,.935-.17*v);
      glaze.addColorStop(v,'rgba(0,0,0,'+a+')');
    }
    ink.globalCompositeOperation='destination-in';
    ink.fillStyle=glaze;ink.fillRect(0,0,W,H);
    ink.globalCompositeOperation='source-over';
    ctx.drawImage(layer,-w/2,-h/2,w,h);
  }

  window.bottleMetamorph=function(ctx,id,maskImage,bottleImage,box,cx,cy,maskWidth,bottleHeight,p){
    if(!(maskWidth>0&&bottleHeight>0))return;
    const mw=maskWidth,mh=mw*maskImage.height/maskImage.width;
    const bh=bottleHeight,bw=bh*(box.r-box.l)/(box.b-box.t);
    const alpha=ctx.globalAlpha,scale=min(1.6,max(.64,bh/392));
    ctx.save();ctx.translate(cx,cy);
    if(p<.488){
      ctx.globalAlpha=alpha*(1-ease(p,.151,.488));
      ctx.drawImage(maskImage,-mw/2,-mh/2,mw,mh);
    }
    ctx.globalAlpha=alpha;
    colour(ctx,bottleImage,box,bw,bh,p);
    if(p<=.013||p>=.967){ctx.restore();return}
    const from=contour(maskImage),to=contour(bottleImage,box);
    const warm=tone[id]||tone[6];
    ctx.globalCompositeOperation='screen';
    ctx.lineJoin=ctx.lineCap='round';
    const glow=(x,y,amount,r)=>{
      if(amount<=0)return;
      const halo=ctx.createRadialGradient(x,y,0,x,y,r);
      halo.addColorStop(0,'#fff7cd');halo.addColorStop(.16,'#ffc26475');halo.addColorStop(1,'#e9a04500');
      ctx.globalAlpha=alpha*amount;ctx.fillStyle=halo;
      ctx.fillRect(x-r,y-r,r*2,r*2);
      ctx.fillStyle='#fff2c8';ctx.beginPath();ctx.arc(x,y,1.25*scale,0,2*PI);ctx.fill();
    };
    function stroke(tint,width,a){
      ctx.globalAlpha=alpha*a;ctx.lineWidth=width*scale;ctx.strokeStyle=tint;ctx.stroke();
    }
    for(let side=0;side<2;side++){
      const dir=side?1:-1;
      for(let lane=0;lane<3;lane++){
        const phase=p-lane*.028,head=ease(phase,.013,.323);
        const power=ease(phase,.013,.153)*(1-ease(p,.732-.04*lane,.967-.075*lane));
        if(!power)continue;
        const at=(index)=>{
          const i=min(N-1,Math.floor(index)),t=index-i;
          const M=from[side],B=to[side];
          const a=lerp(M[i][0],M[i+1][0],t),b=lerp(M[i][1],M[i+1][1],t);
          const c=lerp(B[i][0],B[i+1][0],t),d=lerp(B[i][1],B[i+1][1],t);
          const f=index/N;
          const z=ease(phase,.156+.108*f,.495+.132*f);
          const arch=sin(PI*z)*sin(PI*f);
          return [lerp(a*mw,c*bw*(1-lane*.05),z)+dir*mw*(.074+.036*lane)*arch,
            lerp(b*mh,d*bh*(1-lane*.019),z)+.046*bh*arch*cos(f*PI)];
        };
        ctx.beginPath();
        for(let i=0;i<N*head;i++)ctx.lineTo(...at(i));
        const point=at(head*N);ctx.lineTo(...point);
        if(!lane)stroke(warm,4.5,.103*power);
        stroke(lane?warm:'#ffdfa1',lane?.59:1.03,power*(lane?.47:.91));
        if(!lane){
          glow(...point,power*(1-ease(phase,.285,.35)),scale*13);
          for(let k=0;k<3;k++){
            const u=(phase-.22-k*.064)/.417;
            if(u>0&&u<1)glow(...at(N*ease(u,0,1)),power*sin(PI*u),scale*10);
          }
        }
      }
    }
    ctx.restore();
  };
  window.bottleMetamorph.prepare=(maskImage,bottleImage,box)=>{
    contour(maskImage);contour(bottleImage,box);
  };
})();
