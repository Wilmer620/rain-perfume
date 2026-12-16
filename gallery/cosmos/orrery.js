import * as T from '../../fragrance-finder/assets/sojourn-3d/three.module.js';
import {foundry} from './metals.js?v=17';

const {PI,sin,cos,min,max}=Math, tau=PI*2;
const v=(...xyz)=>new T.Vector3(...xyz);
const clamp=x=>min(1,max(0,x));
function ease(x,a=0,b=1){const z=clamp((x-a)/(b-a));return z*z*(3-2*z)}
const colors=[0xffab51,0x99cfff,0xefad75,0x97ddcf,0xa4baff,0xffbb62];
const rgb=x=>new T.Color(x).convertLinearToSRGB();
const group=parent=>{const g=new T.Group();parent.add(g);return g};
function mesh(parent,geo,mat,x=0,y=0,z=0){
  const m=new T.Mesh(geo,mat);parent.add(m);m.position.set(x,y,z);return m;
}
const ring=(g,r,w,mat,z=0)=>mesh(g,new T.TorusGeometry(r,w,8,144),mat,0,0,z);
const tube=(g,points,r,material,closed=false,segments=96)=>mesh(g,
  new T.TubeGeometry(new T.CatmullRomCurve3(points,closed),segments,r,6,closed),material);
function crown(g,n,r,mat,wide,long,z=0){
  const marks=new T.InstancedMesh(new T.BoxGeometry(1,1,1),mat,n);
  const m=new T.Object3D();
  for(let i=0;i<n;i++){
    const a=i*tau/n,l=long*(i%6===0?1:i%3===0?.62:.35);
    m.position.set((r-l/2)*sin(a),(r-l/2)*cos(a),z);
    m.rotation.z=-a;m.scale.set(wide*(i%6===0?1.48:1),l,wide*1.6);
    m.updateMatrix();marks.setMatrixAt(i,m.matrix);
  }
  g.add(marks);return marks;
}
function beading(parent,n,r,mat,size,z=0,elongate=1){
  const obj=new T.InstancedMesh(new T.OctahedronGeometry(1),mat,n),m=new T.Object3D();
  for(let i=0;i<n;i++){
    const a=tau*i/n;
    m.position.set(r*sin(a),r*cos(a),z);m.rotation.z=-a;
    m.scale.set(size,size*elongate,size);m.updateMatrix();obj.setMatrixAt(i,m.matrix);
  }
  parent.add(obj);return obj;
}
function flame(g,color,r,spike=0,strength=1){
  const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    uniforms:{tint:{value:rgb(color)},spike:{value:spike},power:{value:strength}},
    vertexShader:`varying vec2 st;
      void main(){
        st=uv*2.-1.;
        vec3 center=(modelViewMatrix*vec4(0.,0.,0.,1.)).xyz;
        vec2 scale=vec2(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz));
        gl_Position=projectionMatrix*vec4(center+vec3(position.xy*scale,0.),1.);
      }`,
    fragmentShader:`varying vec2 st;uniform vec3 tint;uniform float spike,power;
      void main(){
        vec2 p=abs(st);
        float r=length(p);
        float glow=pow(max(0.,1.-r),3.)*.46+exp(-8.*r);
        float spark=exp(-48.*r)*3.+exp(-.32*p.x-195.*p.y)*(1.-p.x)*(1.-p.x);
        gl_FragColor=vec4((glow+spike*spark)*power*tint,1.);
      }`});
  const m=mesh(g,new T.PlaneGeometry(1,1),mat);m.scale.setScalar(r);return m;
}
function ribbon(g,colors,width){
  const geom=new T.BufferGeometry(),count=96;
  const verts=new T.BufferAttribute(new Float32Array(count*3),3);
  geom.setAttribute('position',verts);
  const palette=new Float32Array(count*3);
  for(let j=0;j<count;j++){
    const t=j/(count-1);
    const shade=rgb(colors[0]).lerp(rgb(colors[1]),t).multiplyScalar(t*t*width);
    shade.toArray(palette,j*3);
  }
  geom.setAttribute('color',new T.BufferAttribute(palette,3));
  const obj=new T.Line(geom,new T.LineBasicMaterial({transparent:true,vertexColors:true,blending:T.AdditiveBlending,depthWrite:false}));
  obj.frustumCulled=false;g.add(obj);
  return fn=>{
    for(let j=0;j<count;j++){const point=fn(j/(count-1));verts.setXYZ(j,point.x,point.y,point.z)}
    verts.needsUpdate=true;
  };
}
function particles(g,amount,field,initial,update,pointSize=1){
  const geo=new T.BufferGeometry(),p=[],seed=[],rgbData=[];
  for(let j=0;j<amount;j++){
    const [x,y,z,a,b,f,s,tint]=initial(j);
    p.push(x,y,z);seed.push(a,b,f,s);rgbData.push(...rgb(tint).toArray());
  }
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
  geo.setAttribute('seed',new T.Float32BufferAttribute(seed,4));
  geo.setAttribute('col',new T.Float32BufferAttribute(rgbData,3));
  const material=new T.ShaderMaterial({transparent:true,blending:T.AdditiveBlending,depthWrite:false,
    uniforms:{...field,amount:{value:pointSize},alpha:{value:1}},
    vertexShader:`
      uniform float clock,energy,amount,alpha,density;
      attribute vec4 seed;attribute vec3 col;
      varying vec3 tint;
      void main(){
        vec3 p=position;
        float bright=alpha, scale=1.;
        ${update}
        vec4 mv=modelViewMatrix*vec4(p,1.);
        float z=max(.03,-mv.z);
        gl_Position=projectionMatrix*mv;
        float diameter=amount*scale*(.86+seed.w*seed.w*2.6)*density;
        gl_PointSize=clamp(diameter*7./z,1.,32.);
        tint=col*bright*smoothstep(.12,1.,z)*min(1.,diameter*7./z);
      }`,
    fragmentShader:`
      varying vec3 tint;
      void main(){vec2 q=gl_PointCoord-.5;float f=dot(q,q);
        gl_FragColor=vec4(tint*(exp(-24.*f)+.16*exp(-11.*f)),1.);
      }`});
  const cloud=new T.Points(geo,material);
  cloud.frustumCulled=false;g.add(cloud);return cloud;
}
export function createOrbit(canvas,items){
  const renderer=new T.WebGLRenderer({canvas,antialias:false,alpha:false,powerPreference:'high-performance'});
  let seed=48391;
  function rand(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(45,1,.035,160);
  const forge=foundry(renderer,rand),{field,sky,alloy,stone,shader}=forge;
  const {clock,key,energy}=field;
  field.density={value:1};
  scene.add(sky);
  const gold=alloy(0xd4a05f,.23),pale=alloy(0xffe5b8),steel=alloy(0x929eb9,.28);
  const brass=alloy(0x875134,.36),black=alloy(0x393649,.31);
  const planets=colors.map((_,n)=>stone(n));
  const family=group(scene),pos=v();
  let w,h,aspect,compact,focus=5;
  const star=group(family);
  const sun=mesh(star,new T.SphereGeometry(1,96,64),planets[5]);
  const corona=flame(star,0xff8a36,8.6,0,1.03);
  const air=flame(star,0xff9745,4.8,0,1.38);
  const sunburst=flame(star,0xffd58b,1.48,.96,1.18);
  const ashes=particles(star,4400,field,()=>[0,0,0,rand()*tau,rand(),rand(),rand(),rand()>.45?0xffab42:0xffdb92],
    `float f=fract(seed.y+clock*(.041+.052*seed.w));
     float a=seed.x+.075*clock+f*.36;
     float radius=1.+f*f*(.41+seed.z*1.13);
     p=vec3(radius*cos(a),radius*sin(a),.42*seed.z-.21);
     bright=(1.-f)*.88;scale=.6+seed.w*.91;`,.94);
  const prominences=group(star);
  for(let j=0;j<22;j++){
    const a=j*2.399,r=.04+.13*rand(),points=[];
    for(let i=0;i<19;i++){
      const f=i/18,b=a+f*(.075+r*.69),R=.954+r*sin(f*PI)+.008*cos(i*13+j);
      points.push(v(R*cos(b),R*sin(b),.16*cos(a)));
    }
    tube(prominences,points,.0052,gold,false,26);
  }
  // Orbits are ellipses in five inclined planes. Planet centres, their
  // labels and the orbit dust are derived from these same spatial paths.
  const baseAngles=[2.11,.827,-.178,-1.33,3.44];
  const paths=[],nodes=[],tracks=[],beacons=[],bodies=[],motes=[];
  const positions=Array.from({length:6},()=>({x:0,y:0,r:0}));
  for(let j=0;j<5;j++){
    const orbit=group(family),body=group(orbit);
    const ball=mesh(body,new T.SphereGeometry(1,56,40),planets[j]);
    if(j===1){
      const rings=group(body);rings.rotation.set(1.12,.38,.15);
      ring(rings,1.46,.035,pale);ring(rings,1.61,.017,steel);ring(rings,1.87,.015,gold);
      crown(rings,88,1.76,pale,.027,.11);
    }
    if(j===2){
      const frame=group(body);frame.rotation.set(.17,.29,.41);
      ring(frame,1.23,.028,gold);ring(frame,1.45,.019,pale);crown(frame,72,1.42,pale,.026,.164);
      ring(frame,1.67,.023,brass).rotation.x=1.15;
    }
    if(j===0){
      ring(body,1.44,.026,gold).rotation.set(.52,1.27,.1);
      beading(body,18,1.4,gold,.058,0,1.65);
    }
    if(j===3){
      ball.scale.y=1.18;ring(body,1.56,.029,steel,-.15).rotation.set(1.22,-.23,.1);
    }
    const light=flame(body,colors[j],6,0,.37);light.position.z=-.51;
    const beacon=flame(orbit,colors[j],1,.65,.89);
    const line=new T.LineLoop(new T.BufferGeometry(),new T.LineBasicMaterial({color:0xefce91,transparent:true,opacity:.42,depthWrite:false}));
    line.geometry.setAttribute('position',new T.BufferAttribute(new Float32Array(3*320),3));
    line.frustumCulled=false;
    orbit.add(line);
    paths.push(orbit);nodes.push(body);tracks.push(line);beacons.push(beacon);bodies.push(ball);
    const motesOnOrbit=particles(orbit,478,field,()=>[0,0,0,rand(),rand()-.5,rand(),rand(),rand()>.5?colors[j]:0xe5d2ab],
      `bright*=.39+.53*seed.z;scale=1.38;`,.96);
    motes.push(motesOnOrbit);
  }
  const drift=particles(family,3900,field,j=>[(rand()-.5)*35,(rand()-.5)*21,-10+rand()*18,rand(),rand(),rand(),rand(),j%9?0xb6cfff:0xffd593],
    `p.x+=.11*sin(clock*.21+seed.z*6.);
      p.y+=.15*cos(clock*.24+seed.x*7.);
      bright*=.36+.35*sin(clock*(.4+seed.x)+seed.y*19.);
      scale=1.2+seed.z;`,1.09);
  // The bottle is the original RAIN plate. Its own alpha and luminance supply
  // a moving grazing reflection. The label is deliberately kept out of it.
  const display=group(family),bottle=group(display);
  const loader=new T.TextureLoader();
  const images=items.map(item=>loader.load(item.cutout,()=>{if(ready&&still)render(clock.value,focus,0,0,true)}));
  let ready=false,still=false;
  const bottleUniforms={product:{value:images[5]},tint:{value:rgb(colors[5])},change:{value:1}};
  const glass=`
    uniform sampler2D product;
    uniform vec3 tint;
    uniform float change,reflection;
    void main(){
      vec2 p=tex;
      if(reflection>.5)p.y=1.-p.y;
      vec2 uv=vec2(.5+(p.x-.5)*.256,.5+(p.y-.5)*.872);
      vec4 ink=texture2D(product,uv);
      if(ink.a<.028)discard;
      float glassEdge=1.-texture2D(product,uv+vec2(.0026,.0)).a*
                          texture2D(product,uv-vec2(.0026,.0)).a;
      float bevel=abs(p.x-.5);
      float shine=exp(-sq((p.x-.33-.23*sin(clock*.46)-.35*p.y)*39.));
      float edgeLight=smoothstep(.21,.36,bevel)+.5*glassEdge+smoothstep(.74,.81,p.y);
      float sweep=exp(-sq((p.y-change*1.46+.21+.15*p.x)*12.));
      vec3 tone=ink.rgb*(.93+.08*edgeLight)+(.23*shine+.135*glassEdge+.33*sweep)*edgeLight*tint;
      tone+=tint*pow(max(p.x,0.),6.)*.173;
      // Keep the cutout edge intact. Only the floor reflection fades.
      float alpha=ink.a;
      if(reflection>.5)alpha*=.42*exp(-p.y*16.)*(1.-smoothstep(.04,.19,p.y));
      gl_FragColor=vec4(tone,alpha);
    }`;
  const card=shader(glass,{...bottleUniforms,reflection:{value:0}},{transparent:true,depthWrite:false});
  const mirrored=shader(glass,{...bottleUniforms,reflection:{value:1}},{transparent:true,depthWrite:false});
  const aspectBottle=1122*.256/(1402*.872);
  const plane=new T.PlaneGeometry(aspectBottle,1);
  const real=mesh(bottle,plane,card);real.renderOrder=5;
  const reflection=mesh(bottle,plane,mirrored,0,-1.003);reflection.renderOrder=5;
  const foundation=group(display);foundation.position.y=-.506;
  const foot=mesh(foundation,new T.CylinderGeometry(.36,.37,.018,128),black,0,-.013,0);
  foundation.rotation.x=.185;
  for(const r of [.161,.282,.353,.373]){
    const edge=ring(foundation,r,r===.353?.0026:.0014,r===.282?steel:gold);edge.rotation.x=PI/2;
  }
  const glint=flame(foundation,0xffc780,.39,.94,.86);glint.position.set(.23,.011,.27);
  const backlight=flame(display,0x7199cd,2.36,0,.43);
  backlight.position.set(.036,.035,-.215);
  const backBand=group(display);backBand.position.set(.019,-.033,-.67);
  const halo=ring(backBand,.575,.0034,brass);halo.rotation.set(.62,1.11,-.71);
  const halo2=ring(backBand,.531,.002,pale);halo2.rotation.set(.72,1.17,-.73);
  const threads=group(family);
  const fogLines=Array.from({length:21},(_,i)=>ribbon(threads,[0x557cc6,0xe7bf76],i%5?.065:.19));
  const scent=particles(family,820,field,j=>[0,0,0,rand(),rand(),rand(),rand(),j%3?0xf8ddb3:0xb0d8ff],
    `bright*=.24+seed.z*.43;`,1.08);
  let H,W,starRadius,baseY,reset=-3;
  const eyeDistance=12;
  function orbitPosition(i,a,out){
    const rx=(compact?.393:.277)*W*[.78,1.,1.017,.96,.896][i];
    const ry=(compact?.18:.319)*H*[.86,.78,.83,.982,.694][i];
    const tilt=[-.23,.136,-.169,.16,.27][i];
    const depth=-sin(a)*[.95,1.43,1.37,1.23,.76][i];
    return out.set(rx*cos(a),ry*(sin(a)+tilt*cos(a)),depth);
  }
  const point=v(),offset=v();
  function positionAt(x,y,z){
    return v(W*(x-.5),H*(.5-y),0).multiplyScalar(1-z/eyeDistance).setZ(z);
  }
  function layOut(){
    H=2*eyeDistance*Math.tan(20*PI/180);W=H*aspect;
    baseY=compact?.365:.486;
    starRadius=min(W*(compact?.111:.084),H*(compact?.061:.117));
    const sunPosition=positionAt(compact?.5:.641,baseY,0);
    star.position.copy(sunPosition);star.scale.setScalar(starRadius);
    for(let j=0;j<5;j++){
      paths[j].position.copy(sunPosition);
      const attr=tracks[j].geometry.attributes.position;
      for(let k=0;k<attr.count;k++){
        orbitPosition(j,tau*k/attr.count,point);attr.setXYZ(k,point.x,point.y,point.z);
      }
      attr.needsUpdate=true;
      const geo=motes[j].geometry,ps=geo.attributes.position,noise=geo.attributes.seed;
      for(let k=0;k<ps.count;k++){
        orbitPosition(j,noise.getX(k)*tau,point);
        const deviation=noise.getY(k)*.142;
        ps.setXYZ(k,point.x+deviation,point.y+.09*noise.getZ(k)-.045,point.z);
      }
      ps.needsUpdate=true;
    }
    display.position.copy(positionAt(compact?.234:.184,compact?.801:.433,3.45));
  }
  function mapLabels(obj,index,radius){
    const label=positions[index];
    obj.getWorldPosition(point);
    const z=eyeDistance-point.z;
    point.project(camera);
    label.x=(point.x+1)*w*.5;label.y=(1-point.y)*h*.5;label.r=radius*h/H*eyeDistance/z;
  }
  let retreat=0,previousTime=0;
  function orbitView(t,selection,dx,dy,reduced,resting){
    // Use the same clock as the moving orbits. A manual selection can
    // reverse a withdrawal midway without resetting the bottle's pose.
    const dt=t-previousTime;
    previousTime=t;
    retreat=reduced||dt<0?0:clamp(retreat+(resting?dt:-dt)/.76);
    const rest=ease(retreat);
    if(selection!==focus){
      focus=selection;reset=reduced?t-2:t;
      bottleUniforms.product.value=images[selection];bottleUniforms.tint.value.copy(rgb(colors[selection]));
    }
    const timeSince=t-reset;
    const shift=ease(timeSince,0,.96);
    bottleUniforms.change.value=shift;
    camera.clearViewOffset();camera.fov=40;
    camera.position.set(.198*dx,.132*dy,eyeDistance);
    camera.up.set(0,1,0);
    camera.lookAt(0,0,0);
    camera.updateProjectionMatrix();camera.updateMatrixWorld();
    key.value.copy(star.position);energy.value=1.16;
    clock.value=t;
    sky.material.uniforms.offset.value.set(.015*dx+.009*sin(t*.041),.015*dy+.007*cos(t*.071));
    sky.material.uniforms.dim.value=.73;
    corona.material.uniforms.power.value=.54;
    ashes.material.uniforms.alpha.value=.74;
    sun.rotation.y=t*.071;prominences.rotation.z=.048*t;
    sunburst.position.set(.761,.65,.15);
    sunburst.material.uniforms.power.value=(.91+.16*sin(t*1.03));
    air.material.uniforms.power.value=(.81+.11*sin(.61*t));
    ashes.rotation.z=.012*t;
    mapLabels(star,5,starRadius);
    for(let k=0;k<5;k++){
      const node=nodes[k],active=k===selection;
      const a=baseAngles[k]+.046*sin(.17*t+k);
      const r=starRadius*[.278,.432,.353,.309,.306][k];
      orbitPosition(k,a,node.position);
      const size=r*(active?1+.15*shift*(1-rest):1);
      node.scale.setScalar(size);
      bodies[k].rotation.y=t*(.073+k*.008);
      node.rotation.z=.17*sin(t*.124+k);
      tracks[k].material.opacity=active?.73-.41*rest:.32;
      orbitPosition(k,a+t*.17+.5,beacons[k].position);
      beacons[k].scale.setScalar(r*(active?2.66-rest:1.66));
      mapLabels(node,k,size);
    }
    display.scale.setScalar(min(compact?H*.251:H*.421,compact?W*.54:W*.408)*(1-3.45/eyeDistance));
    // Exchange one texture in place. A direct pick has a short rise, while
    // the guided return starts at the exact scale of the resting bottle.
    const inset=.3*rest+.06*(1-rest)*(1-ease(timeSince,0,.32));
    bottle.scale.setScalar(1-inset);
    bottle.position.y=-.5*inset;
    backBand.rotation.z=.14*sin(t*.32)+.53*(1-shift)*(1-rest)+.58*rest;
    backlight.material.uniforms.tint.value.copy(rgb(colors[selection])).lerp(rgb(0x7baddf),.32);
    glint.position.x=.135+.09*sin(.55*t);
    const end=display.position;
    const start=nodes[selection]||star;
    start.getWorldPosition(offset);
    const travel=(f,n,out)=>{
      const wave=sin(f*PI),phi=f*7.8-.52*t;
      out.lerpVectors(offset,end,f);
      out.x+=.107*wave*cos(phi+n*.15);
      out.y+=wave*(H*.086*sin(phi*.64)+n*.018*cos(phi));
      out.z+=wave*(.64+.3*sin(phi+n*.15));
      return out;
    };
    const dot=scent.geometry.attributes.position,attrs=scent.geometry.attributes.seed;
    for(let k=0;k<dot.count;k++){
      const f=(attrs.getX(k)+t*.091)%1;
      travel(f,attrs.getY(k)*22.,pos);
      const spread=sin(PI*f)*attrs.getZ(k)*.31;
      dot.setXYZ(k,pos.x+spread*sin(k),pos.y+spread*cos(k),pos.z);
    }
    dot.needsUpdate=true;
    scent.material.uniforms.alpha.value=(.47+.47*(1-shift))*(1-.82*rest);
    for(let j=0;j<fogLines.length;j++){
      fogLines[j](f=>travel(f*(.961-.81*rest),j,point));
    }
  }
  function resize(){
    w=canvas.clientWidth;h=canvas.clientHeight;aspect=w/h;compact=w<=760;
    const pixelRatio=min(devicePixelRatio,1.8,(software?960:compact?1420:1920)/max(w,h));
    renderer.setPixelRatio(pixelRatio);renderer.setSize(w,h,false);
    camera.aspect=aspect;field.density.value=pixelRatio*min(1.36,h/720);
    forge.size(canvas.width,canvas.height);layOut();
  }
  function render(t,selected,dx=0,dy=0,reduced=false,resting=false){
    ready=true;still=reduced;
    if(reduced)focus=-1;
    orbitView(t,selected,dx,dy,reduced,resting);
    forge.expose(scene,camera);
  }
  function sunAnchor(){return {x:compact?.5:.641,y:baseY}}
  function place(elements){
    elements.forEach((el,i)=>{
      const {x,y,r}=positions[i];
      el.style.left=x+'px';el.style.top=y+'px';
      el.style.setProperty('--radius',Math.max(r,6)+'px');
    });
  }
  const gl=renderer.getContext(),info=gl.getExtension('WEBGL_debug_renderer_info');
  const software=!!info&&/swiftshader|llvmpipe|software|basic render/i.test(gl.getParameter(info.UNMASKED_RENDERER_WEBGL));
  return {resize,render,place,sunAnchor,spatial:true,software};
}
