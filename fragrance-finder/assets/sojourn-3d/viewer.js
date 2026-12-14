import * as THREE from './three.module.js';
import {OrbitControls} from './OrbitControls.js';
import {RoomEnvironment} from './RoomEnvironment.js';

let dialog,renderer,scene,camera,controls,model,products,current,request=0,frame=0,auto=false,lastTime=0,returnFocus;
const textures=new Map(),reduced=matchMedia('(prefers-reduced-motion: reduce)');
const url=new URL('./viewer.css',import.meta.url);
function node(tag,cls,text){const n=document.createElement(tag);if(cls)n.className=cls;if(text)n.textContent=text;return n}
function render(){if(!dialog.open||!renderer)return;renderer.render(scene,camera);dialog.dataset.azimuth=controls.getAzimuthalAngle().toFixed(3);dialog.dataset.drawCalls=renderer.info.render.calls}
function stop(){cancelAnimationFrame(frame);frame=0;lastTime=0}
let inView=true,spin=0;
function tick(t){
 if(!dialog.open||!auto||document.hidden||!inView||!model){stop();return}
 const dt=lastTime?Math.min(t-lastTime,64)/1000:0;
 spin+=(1-spin)*(1-Math.exp(-dt*3.8));
 // Slow down around the label and catch the edge light on the return.
 const angle=controls.getAzimuthalAngle()-model.rotation.y;
 model.rotation.y+=dt*spin*(.265-.11*Math.cos(angle));
 lastTime=t;render();frame=requestAnimationFrame(tick);
}
function glide(theta,phi,radius=6.6){
 setAuto(false);
 const pose=new THREE.Spherical().setFromVector3(camera.position);
 const start=performance.now(),yaw=model.rotation.y%(2*Math.PI);
 const arc=theta-pose.theta+yaw;
 const travel=Math.atan2(Math.sin(arc),Math.cos(arc));
 const duration=410+Math.abs(travel)*183;
 function move(now){
   const u=reduced.matches||!inView?1:Math.max(0,Math.min(1,(now-start)/duration));
   const f=u*u*u*(10+u*(-15+u*6));
   model.rotation.y=yaw*(1-f);
   camera.position.setFromSphericalCoords(
     pose.radius+(radius-pose.radius)*f+.21*Math.sin(f*Math.PI),
     pose.phi+(phi-pose.phi)*f,
     pose.theta+(travel-yaw)*f);
   controls.update();
   if(u<1)frame=requestAnimationFrame(move);else{frame=0;render()}
 }
 move(start);
}
function setAuto(on){auto=on;spin=0;const b=dialog.querySelector('[data-auto]');b.textContent=on?'暂停旋转':'自动旋转';b.setAttribute('aria-pressed',String(on));stop();if(on&&dialog.open&&!document.hidden)frame=requestAnimationFrame(tick)}
function resize(){if(!renderer||!dialog.open)return;const view=dialog.querySelector('.sj-view');renderer.setSize(view.clientWidth,view.clientHeight,false);camera.aspect=view.clientWidth/view.clientHeight;camera.updateProjectionMatrix();render()}
function initialize(){
 const link=node('link');link.rel='stylesheet';link.href=url.href;document.head.append(link);
 dialog=node('dialog','sj-dialog');dialog.setAttribute('aria-labelledby','sj-name');
 dialog.innerHTML='<header class="sj-head"><div>驻足苦旅<small>THE LONG SOJOURN</small></div><button class="sj-close" aria-label="关闭立体展示">关闭 <span aria-hidden="true">×</span></button></header><div class="sj-layout"><div class="sj-view"><div class="sj-loading" role="status">正在呈现瓶身…</div><p class="sj-help">拖动旋转 · 滚轮缩放 · 方向键调整角度</p></div><aside class="sj-info"><span class="sj-edition"></span><h2 class="sj-name" id="sj-name"></h2><p class="sj-en"></p><p class="sj-line"></p><div class="sj-notes"></div><div class="sj-actions"><button data-reset>回到正面</button><button data-auto aria-pressed="false">自动旋转</button></div><a class="sj-detail">查看香水 <span aria-hidden="true">↗</span></a></aside></div><footer class="sj-bottom"><div class="sj-choices" aria-label="选择香水"></div><span class="sj-count"></span></footer>';
 document.body.append(dialog);
 dialog.querySelector('.sj-close').onclick=()=>dialog.close();
 dialog.addEventListener('close',()=>{request++;setAuto(false);document.body.style.overflow=dialog.dataset.previousOverflow||'';returnFocus?.focus();document.dispatchEvent(new Event('rain:viewer-toggle'))});
 dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}});
 dialog.querySelector('[data-reset]').onclick=()=>{if(model)glide(0,Math.atan2(6.6,.25),Math.hypot(6.6,.25))};
 dialog.querySelector('[data-auto]').onclick=()=>setAuto(!auto);
 new IntersectionObserver(([entry])=>{
   inView=entry.isIntersecting;
   if(!inView)stop();
   else if(dialog.open&&auto&&!frame&&!document.hidden)frame=requestAnimationFrame(tick);
 }).observe(dialog);
 const angles=node('div','sj-angles');angles.setAttribute('aria-label','瓶身视角');
 for(const [key,label] of [['front','正面'],['side','侧面'],['back','背面']]){const b=node('button','',label);b.type='button';b.dataset.view=key;b.onclick=()=>setView(key);angles.append(b)}
 dialog.querySelector('.sj-view').append(angles);
 document.addEventListener('visibilitychange',()=>{stop();if(auto&&!document.hidden&&dialog.open)frame=requestAnimationFrame(tick)});
 reduced.addEventListener('change',()=>{if(reduced.matches)setAuto(false)});
}
function initScene(){
 renderer=new THREE.WebGLRenderer({antialias:true,alpha:true});renderer.setPixelRatio(Math.min(devicePixelRatio,1.75));renderer.setClearColor(0,0);renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=.85;renderer.outputColorSpace=THREE.SRGBColorSpace;
 const canvas=renderer.domElement;canvas.className='sj-canvas';canvas.tabIndex=0;canvas.setAttribute('aria-label','香水瓶立体展示，可拖动旋转，使用左右方向键旋转，上下方向键俯仰，Home 回到正面');dialog.querySelector('.sj-view').prepend(canvas);
 scene=new THREE.Scene();camera=new THREE.PerspectiveCamera(33,1,.1,60);camera.position.set(2.5,1.1,6.2);
 const studio=new THREE.Scene();studio.background=new THREE.Color(0x4b4743);
 for(const [x,y,z,w,h,intensity] of [[-3,1,3,1.4,6,6],[-2.1,.7,3,.10,6,3.5],[3,1,-2,.75,5,6],[2.6,.3,3.5,1.4,5,1.45],[0,5,0,4,2,4],[0,1,-5,4,5,2]]){const panel=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:new THREE.Color().setScalar(intensity),side:THREE.DoubleSide}));panel.position.set(x,y,z);panel.lookAt(0,0,0);studio.add(panel)}
 const pmrem=new THREE.PMREMGenerator(renderer);scene.environment=pmrem.fromScene(studio,.04).texture;studio.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});pmrem.dispose();
 scene.add(new THREE.HemisphereLight(0xfff8e9,0x6b5c45,.6));const light=new THREE.DirectionalLight(0xfffaf2,1.4);light.position.set(3,5,4);scene.add(light);const rimLight=new THREE.DirectionalLight(0xe8eef5,.75);rimLight.position.set(-3,2,-3);scene.add(rimLight);
 const shadowCanvas=document.createElement('canvas');shadowCanvas.width=128;shadowCanvas.height=128;const ctx=shadowCanvas.getContext('2d'),g=ctx.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(63,43,18,0.34)');g.addColorStop(.45,'rgba(63,43,18,0.13)');g.addColorStop(1,'rgba(63,43,18,0)');ctx.fillStyle=g;ctx.fillRect(0,0,128,128);
 const shadow=new THREE.Mesh(new THREE.PlaneGeometry(3.8,2.7),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(shadowCanvas),transparent:true,depthWrite:false}));shadow.rotation.x=-Math.PI/2;shadow.name="floor-shadow";shadow.position.y=-1.36;scene.add(shadow);
 model=new THREE.Group();scene.add(model);
 controls=new OrbitControls(camera,canvas);controls.enablePan=false;controls.enableDamping=false;controls.minDistance=4.1;controls.maxDistance=9;controls.minPolarAngle=.25;controls.maxPolarAngle=Math.PI-.3;controls.rotateSpeed=.6;controls.zoomSpeed=.65;controls.addEventListener('change',render);controls.addEventListener('start',()=>setAuto(false));
 canvas.addEventListener('keydown',e=>{const step=Math.PI/12;if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home'].includes(e.key)){e.preventDefault();setAuto(false);if(e.key==='Home'){dialog.querySelector('[data-reset]').click();return}const offset=camera.position.clone().sub(controls.target),s=new THREE.Spherical().setFromVector3(offset);if(e.key==='ArrowLeft')s.theta-=step;if(e.key==='ArrowRight')s.theta+=step;if(e.key==='ArrowUp')s.phi=Math.max(.25,s.phi-step);if(e.key==='ArrowDown')s.phi=Math.min(Math.PI-.3,s.phi+step);camera.position.copy(new THREE.Vector3().setFromSpherical(s).add(controls.target));controls.update();render()}});
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();stop();const status=dialog.querySelector('.sj-loading');status.hidden=false;status.textContent='显示已暂停，请关闭后重新打开。'});
 new ResizeObserver(resize).observe(dialog.querySelector('.sj-view'));
}
function bevelBox(w,h,d,r=.035){
 const s=new THREE.Shape();s.moveTo(-w/2+r,-h/2);s.lineTo(w/2-r,-h/2);s.quadraticCurveTo(w/2,-h/2,w/2,-h/2+r);s.lineTo(w/2,h/2-r);s.quadraticCurveTo(w/2,h/2,w/2-r,h/2);s.lineTo(-w/2+r,h/2);s.quadraticCurveTo(-w/2,h/2,-w/2,h/2-r);s.lineTo(-w/2,-h/2+r);s.quadraticCurveTo(-w/2,-h/2,-w/2+r,-h/2);
 const g=new THREE.ExtrudeGeometry(s,{depth:d-2*r,bevelEnabled:true,bevelSegments:5,steps:1,bevelSize:r,bevelThickness:r,curveSegments:8});g.translate(0,0,-d/2+r);return g;
}
function mesh(geometry,material,y=0,z=0){const m=new THREE.Mesh(geometry,material);m.position.set(0,y,z);model.add(m);return m}
function disposeModel(){const maps=new Set(),materials=new Set();for(const child of [...model.children]){child.traverse(o=>{o.geometry?.dispose();const ms=Array.isArray(o.material)?o.material:[o.material];ms.filter(Boolean).forEach(m=>{materials.add(m);['map','bumpMap','roughnessMap'].forEach(k=>{if(m[k])maps.add(m[k])})})});model.remove(child)}maps.forEach(t=>t.dispose());materials.forEach(m=>m.dispose())}
const referenceFiles={feast:'bliss',sojourn:'conflicts',world:'respiration',seasons:'spring',cosmos:'present',after:'fall'};
const referenceRects={
 feast:[[55,76,480,799],[641,76,256,799],[1006,76,480,799]],
 sojourn:[[90,72,421,787],[640,72,234,787],[1019,72,427,787]],
 world:[[54,61,505,853],[635,61,269,853],[1002,61,480,853]],
 seasons:[[152,29,340,873],[647,29,246,873],[1021,29,359,873]],
 cosmos:[[252,27,197,908],[682,27,170,908],[1064,27,203,908]],
 after:[[140,34,395,887],[636,34,266,887],[1002,34,395,887]]
};
const referenceColors={feast:'#fa9779',sojourn:'#3d1c0b',world:'#7e863b',seasons:'#f2dfd5',cosmos:'#e3e7c4',after:'#d8dbe0'};
const referenceCache=new Map();
async function referenceTexture(p){
 const family=p.modelType;
 if(!referenceCache.has(family))referenceCache.set(family,new THREE.TextureLoader().loadAsync(new URL('../model-v3-'+referenceFiles[family]+'-views.png',import.meta.url).href).then(t=>{t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());return t}).catch(e=>{referenceCache.delete(family);throw e}));
 return referenceCache.get(family);
}
function referenceMaterial(p,spec,front,reference,cap=false){
 const material=new THREE.MeshBasicMaterial({color:0xffffff,toneMapped:false});
 const botanical=p.modelType==="herbarium";
 const rectangles=botanical ? [] : referenceRects[p.modelType].map(r=>new THREE.Vector4(r[0]/1536,1-(r[1]+r[3])/1024,r[2]/1536,r[3]/1024));
 const crop=p.crop,original=new THREE.Vector4(crop[0],1-crop[1]-crop[3],crop[2],crop[3]);
 if(botanical){
  // Project unlettered edge glass onto the sides and back of the rectangular flacon.
  rectangles[1]=new THREE.Vector4(original.x+original.z*.025,original.y,original.z*.125,original.w);
  rectangles[2]=new THREE.Vector4(original.x+original.z*.85,original.y,original.z*.125,original.w);
 }
 const radius=Math.max(...spec.points.map(q=>q[1]));
 const tint=new THREE.Color(cap&&p.capColor?p.capColor:p.color),refTint=new THREE.Color(cap&&p.capColor?'#cba98f':referenceColors[p.modelType]);
 const same=botanical||p.id===referenceFiles[p.modelType];
 material.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,{photoFront:{value:front},photoTurn:{value:reference},photoCrop:{value:original},photoSide:{value:rectangles[1]},photoBack:{value:rectangles[2]},photoSize:{value:new THREE.Vector2(radius*2,radius*2*spec.depth)},photoOriginalHeight:{value:botanical?2.505:['figment','tonight','adorn'].includes(p.id)?3.08:2.7},photoTint:{value:tint},photoReferenceTint:{value:refTint},photoRetint:{value:same?0:1},photoCap:{value:cap?1:0},photoTintCap:{value:cap&&p.capColor?1:0},photoTwoTone:{value:p.id==='sunandmoon'?1:0},photoMigration:{value:p.id==='migration'?1:0}});
  shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 photoPosition; varying vec3 photoNormal; varying vec3 viewN, viewP;').replace('#include <begin_vertex>','#include <begin_vertex>\nphotoPosition=position;photoNormal=normal;viewN=normalMatrix*normal;viewP=-(modelViewMatrix*vec4(position,1.)).xyz;');
  shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`#include <common>
   varying vec3 photoPosition;varying vec3 photoNormal;varying vec3 viewN, viewP;
   float softbox(vec3 ray, vec3 direction,float width){
    vec3 side=normalize(vec3(direction.z,0.,-direction.x));
    float x=abs(dot(ray,side)),y=abs(ray.y-direction.y);
    return smoothstep(.33,.72,dot(ray,direction))*(1.-smoothstep(width*.62,width,x))*(1.-smoothstep(.46,.86,y));
   }
   uniform sampler2D photoFront;uniform sampler2D photoTurn;
   uniform vec4 photoCrop;uniform vec4 photoSide;uniform vec4 photoBack;
   uniform vec2 photoSize;uniform vec3 photoTint;uniform vec3 photoReferenceTint;
   uniform float photoRetint;uniform float photoCap;uniform float photoTintCap;uniform float photoTwoTone;uniform float photoMigration;uniform float photoOriginalHeight;
   vec4 projectedSample(sampler2D tex,vec4 crop,vec2 uv){return texture2D(tex,crop.xy+clamp(uv,vec2(.015),vec2(.985))*crop.zw);}
   vec3 recolourGlass(vec3 c,float height){
    float hi=max(c.r,max(c.g,c.b)),lo=min(c.r,min(c.g,c.b));
    float saturation=(hi-lo)/max(hi,.01);
    // Preserve neutral specular whites, while fully replacing the reference
    // perfume's hue even when the chosen edition is nearly black.
    float mask=1.-smoothstep(.84,.985,lo);
    mask*=mix(smoothstep(-1.32,-1.12,height)*(1.-smoothstep(.40,.68,height)),1.,photoTintCap)*photoRetint*max(1.-photoCap,photoTintCap);
    const vec3 luminance=vec3(.2126,.7152,.0722);
    vec3 dyed=clamp(dot(c,luminance)*photoTint/max(dot(photoReferenceTint,luminance),.015),0.,1.);
    vec3 tinted=mix(c,dyed,mask);
    if(photoTwoTone>.5&&photoCap<.5)tinted=mix(tinted,tinted*vec3(.055,.025,.015),(1.-smoothstep(-.55,-.38,height))*(1.-smoothstep(.70,.95,hi)));
    if(photoMigration>.5&&photoCap<.5){vec3 spectrum=mix(vec3(.9,.4,.12),vec3(.28,.58,.8),smoothstep(-.4,.3,height));tinted=mix(tinted,c*spectrum,mask*.45);}
    return tinted;
   }
  `);
  shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
   float v=clamp((photoPosition.y+1.35)/2.7,0.,1.);
   vec2 uvFront=vec2(.5+photoPosition.x/photoSize.x,clamp((photoPosition.y+1.35)/photoOriginalHeight,0.,1.));
   vec2 uvBack=vec2(.5-photoPosition.x/photoSize.x,v);
   vec2 uvSide=vec2(.5-photoPosition.z/photoSize.y,v);
   vec4 f=projectedSample(photoFront,photoCrop,uvFront);
   vec3 b=recolourGlass(projectedSample(photoTurn,photoBack,uvBack).rgb,photoPosition.y);
   vec3 s=recolourGlass(projectedSample(photoTurn,photoSide,uvSide).rgb,photoPosition.y);
   vec3 n=normalize(photoNormal);
   float side=smoothstep(.22,.82,abs(n.x)/(abs(n.x)+abs(n.z)+.001));
   vec3 facing=n.z>=0.?mix(b,f.rgb,f.a):b;
   // Fade the reference plate's white margin into the selected glass.
   float blank=smoothstep(.72,.96,min(s.r,min(s.g,s.b)));
   s=mix(s,photoTint*.59+vec3(.16),blank*.68);
   vec3 photographed=mix(facing,s,side);
   // Keep the original foil and liquid colour in object space. Light cards
   // and the Fresnel rim move across the glass when the view changes.
   vec3 N=normalize(viewN), V=normalize(viewP), R=reflect(-V,N);
   float edge=pow(1.-clamp(dot(N,V),0.,1.),4.);
   float key=softbox(R,vec3(-.86,.08,.51),.17);
   float strip=softbox(R,vec3(-.73,.04,.68),.024);
   float rim=softbox(R,vec3(.93,.1,-.37),.12);
   float fill=softbox(R,vec3(.64,.08,.76),.31);
   float specular=(key*.035+strip*.08+rim*.25+fill*.019+.21*smoothstep(.85,.995,R.y));
   float base=1.-smoothstep(-1.35,-1.19,photoPosition.y);
   float absorption=(.95+.07*N.y-.045*N.x)*(1.-edge*.5-.22*base);
   vec3 glint=vec3(1.,.959,.883)*(specular*(1.+edge)+edge*.12);
   diffuseColor.rgb*=photographed*absorption+glint;
  `);
 };
 material.customProgramCacheKey=()=> 'rain-studio-glass-5';return material;
}

// Closed bottle volumes with reference views projected onto corresponding
// surfaces, plus separate reflective skins, closures and collector details.
function finishTexture(kind){
 const c=document.createElement('canvas');c.width=c.height=256;
 const x=c.getContext('2d'),data=x.createImageData(256,256);
 for(let y=0;y<256;y++)for(let u=0;u<256;u++){
  const noise=(Math.sin(u*127.1+y*311.7)*43758.5453)%1;
  const wave=kind==='stone'?Math.sin(u*.13+Math.sin(y*.037)*8)*26+Math.sin(y*.71)*7:kind==='brushed'?Math.sin(u*2.6)*15:Math.sin(u*.082+Math.sin(y*.09))*5;
  const value=128+wave+noise*(kind==='stone'?35:6),i=(y*256+u)*4;
  data.data[i]=data.data[i+1]=data.data[i+2]=value;data.data[i+3]=255;
 }
 x.putImageData(data,0,0);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t;
}
function named(g,m,name,y=0){const o=mesh(g,m,y);o.name=name;return o}
function cylinder(r1,r2,h,y,m,name){return named(new THREE.CylinderGeometry(r1,r2,h,64),m,name,y)}
function ring(radius,tube,y,m,name){const o=named(new THREE.TorusGeometry(radius,tube,8,80),m,name,y);o.rotation.x=Math.PI/2;return o}
function profileAt(spec,y){
 const a=spec.points;for(let i=1;i<a.length;i++)if(y<=a[i][0]){const f=(y-a[i-1][0])/(a[i][0]-a[i-1][0]);return a[i-1][1]+(a[i][1]-a[i-1][1])*f}return a[a.length-1][1];
}
function bottleGeometry(spec,inset=0,maxY=spec.points.at(-1)[0]){
 const positions=[],uv=[],indices=[],rings=[],section=[];
 const points=spec.points.filter(p=>p[0]<maxY);
 points.push([maxY,profileAt(spec,maxY)]);
 // Centripetal interpolation preserves the long, straight glass walls.
 const curve=new THREE.CatmullRomCurve3(points.map(([y,r])=>new THREE.Vector3(r,y,0)));
 const source=curve.getPoints(Math.max(24,(points.length-1)*12));
 const count=spec.facets||112;
 const corner=i=>new THREE.Vector2(Math.sin(2*Math.PI*i/count),Math.cos(2*Math.PI*i/count));
 for(let i=0;i<count;i++){
  const p=corner(i);
  if(spec.facets){
   // A short polished bevel between two flat cut faces catches a fine highlight.
   const a=p.clone().lerp(corner(i-1),.055), b=p.clone().lerp(corner(i+1),.055);
   section.push(...new THREE.QuadraticBezierCurve(a,p,b).getPoints(5));
  }else{
   const shape=v=>Math.sign(v)*Math.pow(Math.abs(v)<1e-8?0:Math.abs(v),spec.exponent||1);
   section.push(new THREE.Vector2(shape(p.x),shape(p.y)));
  }
 }
 const n=section.length;
 for(let j=0;j<source.length;j++){
  const {y:rawY,x:r}=source[j],y=rawY+inset*Math.max(0,1-(rawY+1.35)/.18),radius=Math.max(.003,r-inset);
  rings.push({y,r:radius});
  for(let i=0;i<=n;i++){
   const point=section[i%n],a=Math.atan2(point.x,point.y);
   const x=point.x*radius,z=point.y*radius*spec.depth;
   const irregular=spec.crafted?1+.001*Math.sin(a*13+rawY*11)+.0004*Math.sin(a*29-rawY*17):1;
   positions.push(x*irregular,y,z*irregular);uv.push(i/n,(y+1.35)/2.7);
   if(j&&i){const k=j*(n+1)+i;indices.push(k-n-2,k,k-1,k-n-2,k-n-1,k)}
  }
 }
 // Bottom and top fans seal the volume, including the liquid's actual surface.
 for(const [j,reverse] of [[0,false],[rings.length-1,true]]){const center=positions.length/3;positions.push(0,rings[j].y,0);uv.push(.5,.5);for(let i=0;i<n;i++){const q=j*(n+1)+i;indices.push(...(reverse?[center,q,q+1]:[center,q+1,q]))}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals();
 const normals=g.attributes.normal;
 for(let j=0;j<source.length;j++){
  const start=j*(n+1),end=start+n;
  const v=new THREE.Vector3().fromBufferAttribute(normals,start).add(new THREE.Vector3().fromBufferAttribute(normals,end)).normalize();
  normals.setXYZ(start,v.x,v.y,v.z);normals.setXYZ(end,v.x,v.y,v.z);
 }
 return g;
}
function perfumeSpec(p){
 // Width follows each original bottle; depth follows its family's solid section.
 const widthGain={herbarium:1,sojourn:1.06,feast:1.08,cosmos:1.14,world:1.06,seasons:1.08,after:1.08};
 const w=(p.modelWidth||1.48)/2*widthGain[p.modelType];
 const specs={
  herbarium:{depth:.62,exponent:.24,points:[[-1.35,w*.86],[-1.29,w*.98],[-1.18,w],[.54,w],[.65,w*.93],[.73,w*.47],[.78,w*.42]]},
  sojourn:{depth:.78,exponent:.23,crafted:true,points:[[-1.35,.62],[-1.32,.71],[-1.23,.74],[.32,.74],[.43,.69],[.47,.29],[.70,.245]]},
  feast:{depth:.90,points:[[-1.35,w*.50],[-1.31,w*.60],[-1.22,w*.70],[-1.02,w*.80],[-.70,w*.92],[-.35,w],[.0,w*.99],[.22,w*.89],[.38,w*.72],[.48,w*.48],[.53,w*.27],[1.02,w*.235]]},
  cosmos:{depth:1.0,exponent:.40,points:[[-1.35,w*.78],[-1.31,w*.96],[-1.20,w],[.48,w],[.60,w*.9],[.64,w*.52],[.70,w*.52]]},
  world:{depth:.90,facets:10,crafted:true,points:[[-1.35,w*.61],[-1.26,w*.86],[-1.02,w],[-.58,w*.95],[.25,w*.84],[.60,w*.74],[.68,w*.704],[.75,w*.47],[.79,w*.407],[.93,w*.407]]},
  seasons:{depth:.88,points:[[-1.35,w*.45],[-1.28,w*.63],[-1.12,w*.85],[-.88,w*.98],[-.61,w],[-.33,w*.88],[.02,w*.69],[.36,w*.37],[.50,w*.20],[.56,w*.17]]},
  after:{depth:.88,points:[[-1.35,w*.25],[-1.28,w*.54],[-1.10,w*.80],[-.84,w*.96],[-.55,w],[-.26,w*.86],[.1,w*.66],[.48,w*.38],[.76,w*.14],[.86,w*.12]]}
 };
 const spec=specs[p.modelType];if(p.modelType==="sojourn")spec.points=spec.points.map(([y,r])=>[y,r*1.06]);spec.fill=p.modelType==='sojourn'?.24:p.modelType==='cosmos'?.48:p.modelType==='world'?.55:p.modelType==='feast'?.40:p.modelType==='seasons'?.32:.51;
 return spec;
}
function addBottleMark(p,spec,metal){
 const c=document.createElement('canvas');c.width=768;c.height=1024;const ctx=c.getContext('2d');
 ctx.textAlign='center';ctx.fillStyle=p.modelType==='after'?'#3e4447':'#d4bc83';ctx.strokeStyle=ctx.fillStyle;
 ctx.lineWidth=1.8;
 for(const [x,y,end] of [[369,70,342],[384,52,380],[399,94,318]]){ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x,end);ctx.stroke()}
 ctx.beginPath();ctx.arc(384,397,3,0,Math.PI*2);ctx.fill();
 ctx.font='400 48px Georgia,serif';ctx.fillText('RAIN',384,497);
 ctx.font='400 17px Georgia,serif';ctx.fillText(p.en.toUpperCase(),384,551,540);
 ctx.font='400 19px "Noto Serif SC",serif';ctx.fillText(p.cn,384,589,530);
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
 const m=new THREE.MeshStandardMaterial({map:t,transparent:true,depthWrite:false,metalness:.5,roughness:.36,polygonOffset:true,polygonOffsetFactor:-2});
 // A curved, thin decal follows the real surface, with no photographed glass.
 const g=new THREE.PlaneGeometry(1,1,24,30),pos=g.attributes.position;
 const width=p.modelType==='cosmos'?.35:p.modelType==='sojourn'?.80:p.modelType==='world'?.76:.86;
 for(let i=0;i<pos.count;i++){
  const x=pos.getX(i)*width,y=pos.getY(i)*1.35-.35,r=profileAt(spec,y),e=spec.exponent||1;
  let z=r*spec.depth*Math.pow(Math.max(0,1-Math.pow(Math.abs(x/r),2/e)),e/2);
  if(spec.facets){const step=Math.PI*2/spec.facets,a=Math.asin(Math.min(.99,Math.abs(x)/r)),left=Math.floor(a/step)*step,right=left+step;const xx=Math.abs(x);z=spec.depth*(r*Math.cos(left)+(r*Math.cos(right)-r*Math.cos(left))*(xx-r*Math.sin(left))/(r*Math.sin(right)-r*Math.sin(left)))}
  pos.setXYZ(i,x,y,z+.009);
 }
 g.computeVertexNormals();named(g,m,'original-name-foil-mark');
}
function buildBottle(p,front,reference){
 const spec=perfumeSpec(p),rough=finishTexture('glass'),brushed=finishTexture('brushed');
 const glass=new THREE.MeshPhysicalMaterial({color:0xffffff,roughness:.055,metalness:0,transmission:1,thickness:.16,ior:1.51,attenuationColor:new THREE.Color(0xeae6dc),attenuationDistance:3,envMapIntensity:1,bumpMap:rough,bumpScale:spec.crafted?.007:.0015,clearcoat:.25,clearcoatRoughness:.05});
 const shell=named(bottleGeometry(spec),referenceMaterial(p,spec,front,reference),'complete-thick-glass-shell');
 const opticalSkin=named(bottleGeometry(spec),new THREE.MeshPhysicalMaterial({color:0xffffff,roughness:.14,transparent:true,opacity:.04,depthWrite:false,envMapIntensity:.7,clearcoat:1,clearcoatRoughness:.08}),'reflective-glass-surface');opticalSkin.scale.setScalar(1.002);
 // Liquid is a separate closed volume with a horizontal meniscus and an air gap.
 const tint=new THREE.Color(p.color),liquidMat=new THREE.MeshPhysicalMaterial({color:tint.clone().lerp(new THREE.Color(0xffffff),.15),roughness:.045,transmission:.72,thickness:.75,ior:1.36,attenuationColor:tint.clone().lerp(new THREE.Color(0xffffff),.12),attenuationDistance:1.7,envMapIntensity:.65});
 const liquid=named(bottleGeometry(spec,.085,spec.fill),liquidMat,'filled-liquid-volume');
 const topR=profileAt(spec,spec.fill)-.085;
 // The closed top fan on the liquid volume supplies the horizontal meniscus.
 const baseSpec={...spec,points:spec.points.filter(q=>q[0]<=-1.20)};baseSpec.points.push([-1.19,profileAt(spec,-1.19)]);
 const heel=named(bottleGeometry(baseSpec),glass.clone(),'heavy-glass-heel');heel.scale.set(.985,1,.985);
 const silver=new THREE.MeshStandardMaterial({color:0xc1c1b9,metalness:1,roughness:.23,bumpMap:brushed,bumpScale:.002});
 const gold=new THREE.MeshStandardMaterial({color:0xe3c298,metalness:.88,roughness:.335,envMapIntensity:1.6,bumpMap:brushed,bumpScale:.0025});
 const bronze=new THREE.MeshStandardMaterial({color:0x654b38,metalness:.75,roughness:.32,bumpMap:finishTexture('stone'),bumpScale:.012});
 const neckY=spec.points.at(-1)[0],neckR=spec.points.at(-1)[1];
 // A real neck surface bridges the shoulder and closure where reference photos
 // contain pale background pixels; this avoids a floating-cap appearance.
 const neckBase=spec.points.at(-2)[0];
 const neckGlass=new THREE.MeshPhysicalMaterial({color:0xe5dfd2,roughness:.12,metalness:.08,transmission:.38,thickness:.14,ior:1.51,envMapIntensity:1.1});
 cylinder(neckR*1.035,profileAt(spec,neckBase)*1.015,neckY-neckBase+.012,(neckY+neckBase)/2,neckGlass,'continuous-glass-neck');
 cylinder(neckR*1.02,neckR*1.02,.065,neckY-.075,silver,'atomizer-crimp');
 cylinder(neckR*.56,neckR*.62,.08,neckY-.17,silver.clone(),'internal-atomizer');
 const tube=named(new THREE.CylinderGeometry(.012,.014,neckY+1.18,12),new THREE.MeshPhysicalMaterial({color:0xffffff,transparent:true,opacity:.20,roughness:.08,depthWrite:false}),'dip-tube',(neckY-1.18)/2);tube.position.z=-neckR*.15;tube.rotation.z=.013;
 if(p.modelType==='sojourn'){
  const stone=new THREE.MeshStandardMaterial({color:0x997853,roughness:.39,metalness:.58,bumpMap:finishTexture('stone'),bumpScale:.053});
  cylinder(.25,.29,.19,.77,bronze.clone(),'weathered-cap-neck');
  for(const [w,h,y,d] of [[.72,.14,.94,.57],[.92,.14,1.07,.68],[1.08,.20,1.23,.78]])named(bevelBox(w,h,d,.024),stone.clone(),'weathered-cap-tier',y);
  for(const y of [.865,1.0,1.13])named(bevelBox(y>1?1.04:.75,.012,y>1?.75:.59,.005),gold.clone(),'cap-fine-edge',y);
  if(p.collector){const curve=new THREE.CatmullRomCurve3([new THREE.Vector3(-.19,1.18,0),new THREE.Vector3(.20,1.32,0),new THREE.Vector3(-.18,1.49,0),new THREE.Vector3(.16,1.67,0)]);named(new THREE.TubeGeometry(curve,48,.036,8,false),bronze.clone(),'collector-zigzag-finial')}
 }else if(p.modelType==='feast'){
  cylinder(neckR*1.35,neckR*1.25,.07,1.06,gold,'cap-underlip');
  cylinder(neckR*1.80,neckR*1.77,.25,1.225,bronze,'textured-bronze-stopper');
  ring(neckR*1.79,.009,1.346,gold.clone(),'cap-machined-edge');
  if(p.id==='bliss'||p.id==='decree'||p.id==='tonight')ring(neckR*1.07,.009,.56,new THREE.MeshPhysicalMaterial({color:0x812617,roughness:.23}),'red-neck-collar');
  if(p.id==='tonight'){
   const mask=named(new THREE.SphereGeometry(.16,32,24),gold.clone(),'collector-sculpted-mask',1.52);mask.scale.set(.77,1.1,.42);
   for(const x of [-.053,.053]){const eye=named(new THREE.TorusGeometry(.037,.009,8,24),bronze.clone(),'mask-eye',1.53);eye.position.set(x,1.53,.063);eye.scale.y=.6}
  }
 }else if(p.modelType==='world'){
  const r=p.collector?.235:neckR*1.44;
  cylinder(neckR*1.13,neckR*1.11,.15,.889,gold.clone(),'brushed-collar');
  ring(neckR*1.115,.008,.83,bronze.clone(),'collar-reveal');
  ring(neckR*1.10,.009,.936,gold.clone(),'cap-lower-bead');
  const capSpec={depth:1,facets:p.collector?0:8,points:[[.95,r*.925],[.962,r*.993],[.98,r],[1.322,r],[1.339,r*.993],[1.35,r*.935]]};
  gold.bumpScale=.009;
  const cap=named(bottleGeometry(capSpec),gold,'faceted-brushed-cap');cap.rotation.y=Math.PI/8;
  if(p.collector){const geo=new THREE.OctahedronGeometry(.23);const edges=new THREE.EdgesGeometry(geo);const crown=new THREE.LineSegments(edges,new THREE.LineBasicMaterial({color:0xcab679}));crown.position.y=1.48;crown.name='open-geometric-crown';model.add(crown);geo.dispose()}
 }else if(p.modelType==='cosmos'){
  cylinder(neckR*1.23,neckR*1.35,.065,.738,silver,'machined-collar');
  cylinder(neckR*.94,neckR,.09,.80,silver.clone(),'orbit-stem');
  const vertices=[],indices=[],steps=192;
  for(let i=0;i<=steps;i++){const t=i/steps,a=t*Math.PI*4.5,r=.15+.12*t,y=.83+.40*t+.07*Math.sin(a+.2);
   for(const [dy,dr] of [[-.028,-.005],[.028,-.005],[.028,.005],[-.028,.005]])vertices.push(Math.cos(a)*(r+dr),y+dy,Math.sin(a)*(r+dr));
   if(i)for(let j=0;j<4;j++){const q=i*4+j,k=i*4+(j+1)%4;indices.push(q-4,k-4,q,k-4,k,q)}
  }
  indices.push(0,2,1,0,3,2,steps*4,steps*4+1,steps*4+2,steps*4,steps*4+2,steps*4+3);
  const ribbon=new THREE.BufferGeometry();ribbon.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));ribbon.setIndex(indices);ribbon.computeVertexNormals();
  named(ribbon,new THREE.MeshStandardMaterial({color:0xd9dcda,metalness:1,roughness:.18,envMapIntensity:1.6,side:THREE.DoubleSide}),'continuous-orbital-ribbon');
  ring(neckR*1.24,.011,.765,silver.clone(),'collar-groove');
 }else if(p.modelType==='seasons'){
  ring(neckR*1.05,.009,.562,gold.clone(),'leaf-collar');
  const leafSpec={depth:.84,points:[[.56,.075],[.70,.13],[.89,.185],[1.08,.155],[1.25,.075],[1.35,.002]]};
  const mat=new THREE.MeshStandardMaterial({color:p.capColor||p.color,metalness:.78,roughness:.28,bumpMap:brushed,bumpScale:.002});named(bottleGeometry(leafSpec),mat,'sculpted-leaf-stopper');
 }else if(p.modelType==='herbarium'){
  const radius=profileAt(spec,.54)*.35;
  cylinder(radius*.84,radius*.84,.07,.80,gold.clone(),'botanical-collar');
  const cap=new THREE.MeshStandardMaterial({color:p.id==="herbarium"?0x12342a:0x10120f,roughness:.19,metalness:.12,bumpMap:brushed,bumpScale:.008});
  cylinder(radius,radius,.31,.995,cap,'botanical-stopper');
  cylinder(radius*1.016,radius*1.016,.008,.865,gold.clone(),'botanical-gold-fillet');
  // Individually model the fine cap flutes and the polished top rim.
  const rim=new THREE.MeshStandardMaterial({color:0x38382e,metalness:.82,roughness:.24});
  cylinder(radius*.99,radius*.99,.012,1.155,rim,'botanical-top-rim');
  for(let k=0;k<48;k++){
   const angle=k*Math.PI*2/48;
   const flute=named(new THREE.CylinderGeometry(.002,.002,.28,6),cap,'botanical-cap-flute',.995);
   flute.position.x=Math.cos(angle)*radius;flute.position.z=Math.sin(angle)*radius;
  }


 }else{
  ring(neckR*1.07,.008,.867,silver.clone(),'crystal-bezel');
  const crystal=new THREE.MeshPhysicalMaterial({color:0xb6c9d3,metalness:.22,roughness:.095,transmission:.34,thickness:.24,ior:1.54,envMapIntensity:1.35,clearcoat:1});
  const stopper={depth:.86,facets:12,points:[[.86,.065],[1.00,.12],[1.14,.15],[1.35,.002]]};named(bottleGeometry(stopper),crystal,'cut-crystal-stopper');
 }
 // Subtle mould lines run through the side shoulders, never through the label.
 if(!spec.facets)for(const sign of [-1,1]){const pts=spec.points.filter(q=>q[0]<spec.fill+.1).map(([y,r])=>new THREE.Vector3(sign*r*1.002,y,0));const g=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),64,.0018,4,false);named(g,new THREE.MeshPhysicalMaterial({color:0xffffff,transparent:true,opacity:.19,depthWrite:false,roughness:.12}),'glass-mould-seam')}
 // Metallic closures retain their own surface finish at every viewing angle.
 // Front names and marks remain those of the actual product photograph.
 // Dispose material templates not owned by any mesh; clones share texture maps.
 const used=new Set(),usedMaps=new Set();model.traverse(o=>{if(o.material){used.add(o.material);for(const k of ['map','bumpMap','roughnessMap'])if(o.material[k])usedMaps.add(o.material[k])}});for(const m of [glass,liquidMat,silver,gold,bronze])if(!used.has(m)){for(const k of ['map','bumpMap','roughnessMap'])if(m[k]&&!usedMaps.has(m[k]))m[k].dispose();m.dispose()}
 model.rotation.set(0,0,0);model.position.set(0,p.collector?-1.35*.09:0,0);model.scale.setScalar(p.collector?.91:1);
 shell.geometry.computeBoundingBox();
 const size=shell.geometry.boundingBox.getSize(new THREE.Vector3());
 dialog.dataset.dimensions=JSON.stringify({width:size.x,height:size.y,depth:size.z,depthRatio:size.z/size.x});
 dialog.dataset.volumeRevision='5';
 dialog.dataset.construction='solid-glass-liquid-2026';dialog.dataset.model=p.modelType;dialog.dataset.surfaces=JSON.stringify(model.children.map(o=>o.name));
}

async function show(p){
 current=p;const ticket=++request;setAuto(false);dialog.dataset.product=p.id;dialog.dataset.ready='false';
 for(const [sel,text] of [['.sj-name',p.cn],['.sj-en',p.en],['.sj-line',p.line],['.sj-notes',p.notes[1]],['.sj-edition',(p.suiteLabel||'驻足苦旅')+(p.collector?' · 典藏':' · 香水')],['.sj-count',String(p.position+1).padStart(2,'0')+' / '+String(p.suiteCount||9).padStart(2,'0')]])dialog.querySelector(sel).textContent=text;
 const heading=dialog.querySelector('.sj-head>div');heading.replaceChildren(document.createTextNode(p.suiteLabel||'驻足苦旅'),node('small','',p.suiteEnglish||'THE LONG SOJOURN'));
 dialog.querySelector('.sj-detail').href=p.detail;dialog.querySelectorAll('.sj-choice').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.id===p.id)));
 const status=dialog.querySelector('.sj-loading');status.hidden=false;status.textContent='正在呈现瓶身…';
 try{
  if(!renderer)initScene();resize();
  if(!textures.has(p.id))textures.set(p.id,new THREE.TextureLoader().loadAsync(p.image).then(t=>{t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=renderer.capabilities.getMaxAnisotropy();return t}).catch(e=>{textures.delete(p.id);throw e}));
  const base=await textures.get(p.id);if(ticket!==request||!dialog.open)return;
  const ref=p.modelType==='herbarium'?base:await referenceTexture(p);if(ticket!==request||!dialog.open)return;
  disposeModel();buildBottle(p,base,ref);
  while(textures.size>8){const key=textures.keys().next().value;if(key===p.id)break;const old=textures.get(key);textures.delete(key);old.then(t=>t.dispose()).catch(()=>{});}
  camera.position.set(1.16,.49,6.55);controls.target.set(0,0,0);controls.update();
  status.hidden=true;dialog.dataset.ready='true';render();

 }catch(e){console.error('3D rendering:',e);status.textContent='当前无法呈现立体视图，可先查看香水详情。';dialog.dataset.ready='error'}
}
export async function open(items,id,trigger){
 if(!dialog)initialize();products=items;const p=products.find(p=>p.id===id)||products[0];
 if(!dialog.open){returnFocus=trigger||document.activeElement;dialog.dataset.previousOverflow=document.body.style.overflow;document.body.style.overflow='hidden';dialog.showModal();document.dispatchEvent(new Event('rain:viewer-toggle'))}
 const choices=dialog.querySelector('.sj-choices');choices.replaceChildren();products.filter(item=>item.group===p.group).forEach(p=>{const b=node('button','sj-choice');b.type='button';b.dataset.id=p.id;b.setAttribute('aria-label',p.cn);b.title=p.cn;const img=node('img');img.src=p.image;img.alt='';b.append(img);b.onclick=()=>show(p);choices.append(b)});
 await show(p);dialog.querySelector('.sj-close').focus();
}
// Reuse the same model and controls directly in a fragrance detail page.
export async function mount(item,host){
 if(!dialog)initialize();products=[item];dialog.classList.add('sj-inline');
 dialog.open=true;host.append(dialog);
 const actions=dialog.querySelector('.sj-actions');dialog.querySelector('.sj-bottom').prepend(actions);
 actions.prepend(dialog.querySelector('.sj-angles'));
 actions.querySelector('[data-reset]').hidden=true;
 dialog.querySelector('.sj-close').hidden=true;
 await show(item);
 return dialog.dataset.ready==='true';
}
// Editorial presentations can offer a few repeatable angles alongside free rotation.
export function setView(view){
 if(!controls||!model)return;
 controls.target.set(0,0,0);
 const angles={front:[0,1.52],side:[Math.PI/2,1.46],back:[Math.PI,1.52],above:[Math.PI/4,.62],threequarter:[Math.PI/4,1.4]};
 const [theta,phi]=angles[view]||angles.front;
 glide(theta,phi);
}
