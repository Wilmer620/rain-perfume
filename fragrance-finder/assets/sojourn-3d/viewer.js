import * as THREE from './three.module.js';
import {OrbitControls} from './OrbitControls.js';
import {RoomEnvironment} from './RoomEnvironment.js';

let dialog,renderer,scene,camera,controls,model,products,current,request=0,frame=0,auto=false,lastTime=0,returnFocus;
const textures=new Map(),reduced=matchMedia('(prefers-reduced-motion: reduce)');
const url=new URL('./viewer.css',import.meta.url);
function node(tag,cls,text){const n=document.createElement(tag);if(cls)n.className=cls;if(text)n.textContent=text;return n}
function render(){if(!dialog.open||!renderer)return;renderer.render(scene,camera);dialog.dataset.azimuth=controls.getAzimuthalAngle().toFixed(3)}
function stop(){cancelAnimationFrame(frame);frame=0;lastTime=0}
function tick(t){if(!dialog.open||!auto||document.hidden){stop();return}if(lastTime)model.rotation.y+=(t-lastTime)*.00022;lastTime=t;render();frame=requestAnimationFrame(tick)}
function setAuto(on){auto=on;const b=dialog.querySelector('[data-auto]');b.textContent=on?'暂停旋转':'自动旋转';b.setAttribute('aria-pressed',String(on));stop();if(on&&dialog.open&&!document.hidden)frame=requestAnimationFrame(tick)}
function resize(){if(!renderer||!dialog.open)return;const view=dialog.querySelector('.sj-view');renderer.setSize(view.clientWidth,view.clientHeight,false);camera.aspect=view.clientWidth/view.clientHeight;camera.updateProjectionMatrix();render()}
function initialize(){
 const link=node('link');link.rel='stylesheet';link.href=url.href;document.head.append(link);
 dialog=node('dialog','sj-dialog');dialog.setAttribute('aria-labelledby','sj-name');
 dialog.innerHTML='<header class="sj-head"><div>驻足苦旅<small>THE LONG SOJOURN</small></div><button class="sj-close" aria-label="关闭立体展示">关闭 <span aria-hidden="true">×</span></button></header><div class="sj-layout"><div class="sj-view"><div class="sj-loading" role="status">正在呈现瓶身…</div><p class="sj-help">拖动旋转 · 滚轮缩放 · 方向键调整角度</p></div><aside class="sj-info"><span class="sj-edition"></span><h2 class="sj-name" id="sj-name"></h2><p class="sj-en"></p><p class="sj-line"></p><div class="sj-notes"></div><div class="sj-actions"><button data-reset>回到正面</button><button data-auto aria-pressed="false">自动旋转</button></div><a class="sj-detail">查看香水 <span aria-hidden="true">↗</span></a></aside></div><footer class="sj-bottom"><div class="sj-choices" aria-label="选择香水"></div><span class="sj-count"></span></footer>';
 document.body.append(dialog);
 dialog.querySelector('.sj-close').onclick=()=>dialog.close();
 dialog.addEventListener('close',()=>{request++;setAuto(false);document.body.style.overflow=dialog.dataset.previousOverflow||'';returnFocus?.focus();document.dispatchEvent(new Event('rain:viewer-toggle'))});
 dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}});
 dialog.querySelector('[data-reset]').onclick=()=>{setAuto(false);model.rotation.set(0,0,0);camera.position.set(0,.25,6.6);controls.target.set(0,0,0);controls.update();render()};
 dialog.querySelector('[data-auto]').onclick=()=>setAuto(!auto);
 document.addEventListener('visibilitychange',()=>{stop();if(auto&&!document.hidden&&dialog.open)frame=requestAnimationFrame(tick)});
 reduced.addEventListener('change',()=>{if(reduced.matches)setAuto(false)});
}
function initScene(){
 renderer=new THREE.WebGLRenderer({antialias:true,alpha:true});renderer.setPixelRatio(Math.min(devicePixelRatio,1.75));renderer.setClearColor(0,0);renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=.85;
 const canvas=renderer.domElement;canvas.className='sj-canvas';canvas.tabIndex=0;canvas.setAttribute('aria-label','香水瓶立体展示，可拖动旋转，使用左右方向键旋转，上下方向键俯仰，Home 回到正面');dialog.querySelector('.sj-view').prepend(canvas);
 scene=new THREE.Scene();camera=new THREE.PerspectiveCamera(33,1,.1,60);camera.position.set(2.5,1.1,6.2);
 const room=new RoomEnvironment(),pmrem=new THREE.PMREMGenerator(renderer);scene.environment=pmrem.fromScene(room,.04).texture;room.dispose();pmrem.dispose();
 scene.add(new THREE.HemisphereLight(0xfff8e9,0x6b5c45,.6));const light=new THREE.DirectionalLight(0xfffaf2,1.4);light.position.set(3,5,4);scene.add(light);
 const shadowCanvas=document.createElement('canvas');shadowCanvas.width=128;shadowCanvas.height=128;const ctx=shadowCanvas.getContext('2d'),g=ctx.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(63,43,18,0.34)');g.addColorStop(.45,'rgba(63,43,18,0.13)');g.addColorStop(1,'rgba(63,43,18,0)');ctx.fillStyle=g;ctx.fillRect(0,0,128,128);
 const shadow=new THREE.Mesh(new THREE.PlaneGeometry(3.8,2.7),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(shadowCanvas),transparent:true,depthWrite:false}));shadow.rotation.x=-Math.PI/2;shadow.position.y=-1.42;scene.add(shadow);
 model=new THREE.Group();scene.add(model);
 controls=new OrbitControls(camera,canvas);controls.enablePan=false;controls.enableDamping=false;controls.minDistance=4.1;controls.maxDistance=9;controls.minPolarAngle=.25;controls.maxPolarAngle=Math.PI-.3;controls.rotateSpeed=.75;controls.addEventListener('change',render);controls.addEventListener('start',()=>setAuto(false));
 canvas.addEventListener('keydown',e=>{const step=Math.PI/12;if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home'].includes(e.key)){e.preventDefault();setAuto(false);if(e.key==='Home'){dialog.querySelector('[data-reset]').click();return}const offset=camera.position.clone().sub(controls.target),s=new THREE.Spherical().setFromVector3(offset);if(e.key==='ArrowLeft')s.theta-=step;if(e.key==='ArrowRight')s.theta+=step;if(e.key==='ArrowUp')s.phi=Math.max(.25,s.phi-step);if(e.key==='ArrowDown')s.phi=Math.min(Math.PI-.3,s.phi+step);camera.position.copy(new THREE.Vector3().setFromSpherical(s).add(controls.target));controls.update();render()}});
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();stop();const status=dialog.querySelector('.sj-loading');status.hidden=false;status.textContent='显示已暂停，请关闭后重新打开。'});
 new ResizeObserver(resize).observe(dialog.querySelector('.sj-view'));
}
function bevelBox(w,h,d,r=.035){
 const s=new THREE.Shape();s.moveTo(-w/2+r,-h/2);s.lineTo(w/2-r,-h/2);s.quadraticCurveTo(w/2,-h/2,w/2,-h/2+r);s.lineTo(w/2,h/2-r);s.quadraticCurveTo(w/2,h/2,w/2-r,h/2);s.lineTo(-w/2+r,h/2);s.quadraticCurveTo(-w/2,h/2,-w/2,h/2-r);s.lineTo(-w/2,-h/2+r);s.quadraticCurveTo(-w/2,-h/2,-w/2+r,-h/2);
 const g=new THREE.ExtrudeGeometry(s,{depth:d-2*r,bevelEnabled:true,bevelSegments:3,steps:1,bevelSize:r,bevelThickness:r,curveSegments:8});g.translate(0,0,-d/2+r);return g;
}
function mesh(geometry,material,y=0,z=0){const m=new THREE.Mesh(geometry,material);m.position.set(0,y,z);model.add(m);return m}
function mapPart(base,p,x,y,w,h){const tex=base.clone(),c=p.crop;tex.repeat.set(c[2]*w,c[3]*h);tex.offset.set(c[0]+c[2]*x,1-c[1]-c[3]*(y+h));tex.needsUpdate=true;return tex}
function disposeModel(){const maps=new Set(),materials=new Set();for(const child of [...model.children]){child.traverse(o=>{o.geometry?.dispose();const ms=Array.isArray(o.material)?o.material:[o.material];ms.filter(Boolean).forEach(m=>{materials.add(m);['map','bumpMap','roughnessMap'].forEach(k=>{if(m[k])maps.add(m[k])})})});model.remove(child)}maps.forEach(t=>t.dispose());materials.forEach(m=>m.dispose())}
// Continue the original glass and liquid palette onto unlabelled side/back faces.
// Samples come from the margins, excluding the central artwork and lettering.
function glassSurface(base,p,side){
 const image=base.image,c=p.crop,source=document.createElement('canvas');source.width=256;source.height=384;
 const sc=source.getContext('2d',{willReadFrequently:true});sc.drawImage(image,c[0]*image.width,c[1]*image.height,c[2]*image.width,c[3]*image.height,0,0,256,384);
 const pixels=sc.getImageData(0,0,256,384).data;
 const canvas=document.createElement('canvas');canvas.width=side?256:512;canvas.height=768;
 const ctx=canvas.getContext('2d'),w=canvas.width,h=canvas.height,start=p.bodyStart??(p.collector?.48:.30);
 const frame=ctx.createImageData(w,h),rand=(x,y)=>{const n=Math.sin(x*127.1+y*311.7)*43758.5453;return n-Math.floor(n)};
 for(let y=0;y<h;y++){
  const v=y/(h-1),sy=Math.min(383,Math.round((start+v*(.985-start))*383));
  const tone=[0,0,0];let count=0;
  for(const sx of [59,63,67,188,192,196]){const i=(sy*256+sx)*4;if(pixels[i+3]>100){for(let k=0;k<3;k++)tone[k]+=pixels[i+k];count++}}
  if(count)for(let k=0;k<3;k++)tone[k]/=count;else tone.splice(0,3,190,180,156); if(p.bodyStart!==undefined)for(let k=0;k<3;k++)tone[k]=tone[k]*.2+parseInt(p.color.slice(1+k*2,3+k*2),16)*.8;
  for(let x=0;x<w;x++){
   const u=x/(w-1),edge=Math.min(u,1-u),bottom=Math.max(0,(v-.9)/.1),top=Math.max(0,(.045-v)/.045);
   const rim=Math.max(0,1-edge/(side?.12:.065));
   const glint=Math.exp(-Math.pow((u-.052)/.013,2))*.40+Math.exp(-Math.pow((u-.952)/.009,2))*.52;
   const wave=Math.sin(u*173+Math.sin(v*13)*1.4)*.003+Math.sin(u*59+v*4)*.005;
   const light=(side?.87:.98)+Math.sin(u*Math.PI)*.10+wave+(rand(x,y)-.5)*.025;
   const clear=Math.min(.87,rim*.58+bottom*.67+top*.4+glint),i=(y*w+x)*4;
   for(let k=0;k<3;k++)frame.data[i+k]=Math.min(255,tone[k]*light*(1-clear)+[223,218,201][k]*clear);
   frame.data[i+3]=255;
  }
 }
 ctx.putImageData(frame,0,0);
 // Carry the photographed, irregular glass perimeter around the bottle.
 // Only the rim is reused: no front label is mirrored onto the back.
 const rim=document.createElement('canvas');rim.width=w;rim.height=h;const rc=rim.getContext('2d'),bodyY=start*384,bodyH=(.985-start)*384,rw=side?.19:.14;
 rc.drawImage(source,0,bodyY,256*.14,bodyH,0,0,w*rw,h);
 rc.drawImage(source,256*.86,bodyY,256*.14,bodyH,w*(1-rw),0,w*rw,h);
 rc.drawImage(source,0,bodyY,256,bodyH*.035,0,0,w,h*.035);
 rc.drawImage(source,0,bodyY+bodyH*.932,256,bodyH*.068,0,h*.932,w,h*.068);
 ctx.drawImage(rim,0,0);
 // Blend a subtle vertical reflection into the unlabelled glass, avoiding flat fill.
 const reflection=ctx.createLinearGradient(0,0,w,0);reflection.addColorStop(0,'#fff0');reflection.addColorStop(.18,'#fff0');reflection.addColorStop(.25,'#fff1');reflection.addColorStop(.38,'#fff0');reflection.addColorStop(1,'#fff0');ctx.fillStyle=reflection;ctx.fillRect(w*rw,h*.04,w*(1-rw*2),h*.88);
 const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());return texture;
}
function face(w,h,material,x,y,z,ry=0,rx=0){const m=mesh(new THREE.PlaneGeometry(w,h),material,y,z);m.position.x=x;m.rotation.set(rx,ry,0);return m}
function finishBody(base,p,glass){
 const back=glassSurface(base,p,false),side=glassSurface(base,p,true);
 const material=map=>new THREE.MeshPhysicalMaterial({map,roughness:.28,metalness:0,clearcoat:1,clearcoatRoughness:.12,envMapIntensity:.35});
 face(1.40,1.84,material(back),0,-.43,-.434,Math.PI).name='bottle-back';
 face(.76,1.84,material(side),.759,-.43,0,Math.PI/2).name='bottle-right';
 face(.76,1.84,material(side),-.759,-.43,0,-Math.PI/2).name='bottle-left';
 const heel=glass.clone();heel.opacity=.46;heel.roughness=.19;
 mesh(bevelBox(1.38,.11,.80,.025),heel,-1.335).name='thick-glass-base';
 const shoulder=glass.clone();shoulder.opacity=.35;mesh(bevelBox(1.34,.045,.77,.035),shoulder,.49).name='glass-shoulder';
 const neck=glass.clone();neck.opacity=.42;mesh(new THREE.CylinderGeometry(.29,.32,.18,64),neck,.59).name='glass-neck';
 // Fine mould seams follow both rear corners instead of stopping at the front.
 const seam=new THREE.MeshPhysicalMaterial({color:0xd7cdb5,roughness:.17,transparent:true,opacity:.28,depthWrite:false});
 for(const x of [-.71,.71]){const edge=mesh(new THREE.CylinderGeometry(.006,.006,1.73,8),seam,-.44,-.411);edge.position.x=x;edge.name='rear-glass-seam'}
}
function finishCap(base,p,stone){
 const offset=p.collector?.25:0,scale=p.collector?.76:1;
 const tiers=[[1.08,.20,.78,1.23,.14,0,.72,.09],[.92,.14,.68,1.07,.20,.09,.60,.065],[.72,.14,.57,.94,.265,.155,.47,.065]];
 for(const [w,h,d,y,x,sy,sw,sh] of tiers){
  const texture=mapPart(base,p,x,offset+sy*scale,sw,sh*scale);
  const material=new THREE.MeshStandardMaterial({map:texture,roughness:.87,metalness:.08,bumpMap:stone.bumpMap,bumpScale:.015});
  face(w,h,material,0,y,-d/2-.027,Math.PI).name='cap-back';
  face(d,h,material,w/2+.027,y,0,Math.PI/2).name='cap-right';
  face(d,h,material,-w/2-.027,y,0,-Math.PI/2).name='cap-left';
 }
 // Top and underside use stone grain sampled from the cap, not a blank gold face.
 const grain=mapPart(base,p,.23,offset+.02*scale,.52,.045*scale);
 const top=new THREE.MeshStandardMaterial({map:grain,bumpMap:stone.bumpMap,bumpScale:.028,roughness:.9,metalness:.05});
 face(1.07,.77,top,0,1.356,0,0,-Math.PI/2).name='cap-top';
 face(.71,.56,top,0,.844,0,0,Math.PI/2).name='cap-underside';
}
function buildProfileBottle(base,p){
 const kinds={
  world:{start:.18,segments:8,profile:[[0,.72],[.05,.92],[.2,.85],[.85,.65],[1,.53]]},
  feast:{start:.27,segments:64,profile:[[0,.55],[.04,.68],[.22,.90],[.54,1],[.76,.95],[.92,.70],[1,.28]]},
  cosmos:{start:.27,segments:12,profile:[[0,.73],[.035,.88],[.93,.88],[.98,.70],[1,.49]]},
  seasons:{start:.28,segments:64,profile:[[0,.32],[.06,.60],[.24,.94],[.42,1],[.65,.73],[.85,.40],[1,.15]]},
  after:{start:.14,segments:64,profile:[[0,.16],[.06,.55],[.22,.92],[.40,1],[.61,.77],[.83,.43],[1,.14]]}
 };
 const spec=kinds[p.modelType],radius=p.modelWidth/2,bottom=-1.35,top=1.35-spec.start*2.7,height=top-bottom;
 let points=spec.profile.map(([y,r])=>new THREE.Vector2(radius*r,bottom+y*height)); if(['feast','seasons','after'].includes(p.modelType))points=new THREE.SplineCurve(points).getPoints(80).map(v=>new THREE.Vector2(Math.max(0,v.x),v.y));
 const profile=new THREE.LatheGeometry(points,spec.segments).toNonIndexed(),pos=profile.attributes.position,uv=profile.attributes.uv;
 profile.clearGroups();
 for(let i=0;i<pos.count;i+=3){const front=(pos.getZ(i)+pos.getZ(i+1)+pos.getZ(i+2))/3>radius*.12;profile.addGroup(i,3,front?0:1);for(let j=i;j<i+3;j++)uv.setXY(j,.5+pos.getX(j)/(radius*2),(pos.getY(j)-bottom)/height)}
 const texture=mapPart(base,p,0,spec.start,1,1-spec.start),back=glassSurface(base,{...p,collector:false,crop:p.crop,bodyStart:spec.start},false);
 const front=new THREE.MeshBasicMaterial({map:texture,transparent:true,alphaTest:.015,toneMapped:false});
 const rear=new THREE.MeshPhysicalMaterial({map:back,roughness:.23,clearcoat:1,clearcoatRoughness:.12,envMapIntensity:.3});
 const body=mesh(profile,[front,rear]);body.name=p.modelType+'-sculpted-body';
 const glass=new THREE.MeshPhysicalMaterial({color:0xf4f1e5,transparent:true,opacity:.15,roughness:.1,clearcoat:1,depthWrite:false,side:THREE.DoubleSide});
 const shell=mesh(new THREE.LatheGeometry(points,spec.segments),glass);shell.scale.set(1.025,1.005,1.025);shell.name='continuous-glass-shell';
 const liquid=new THREE.MeshPhysicalMaterial({color:p.color,roughness:.18,clearcoat:1,envMapIntensity:.45});
 const inner=mesh(new THREE.LatheGeometry(points,spec.segments),liquid);inner.scale.set(.86,.92,.86);inner.position.y=-.04;inner.name='inner-liquid-volume';
 const gold=new THREE.MeshStandardMaterial({color:0x9b8050,metalness:.75,roughness:.28});
 const silver=new THREE.MeshStandardMaterial({color:0x9eaaa9,metalness:.9,roughness:.18});
 const bronze=new THREE.MeshStandardMaterial({color:0x3b2920,metalness:.55,roughness:.33});
 function cylinder(rt,rb,h,y,material,segments=48){return mesh(new THREE.CylinderGeometry(rt,rb,h,segments),material,y)}
 if(p.modelType==='world'){
  cylinder(radius*.44,radius*.48,.14,top+.07,gold);cylinder(radius*.72,radius*.72,.40,top+.30,gold.clone(),p.id==='adorn'?32:6);
  if(p.id==='adorn'){const crown=mesh(new THREE.IcosahedronGeometry(.22,0),new THREE.MeshStandardMaterial({color:0x9b8050,metalness:.8,roughness:.25,wireframe:true}),1.31);crown.name='geometric-crown'}
 }else if(p.modelType==='feast'){
  cylinder(radius*.26,radius*.32,.25,top+.11,glass.clone());cylinder(radius*.27,radius*.27,.09,top+.28,gold.clone());cylinder(radius*.33,radius*.35,.19,top+.42,bronze);
  if(p.id==='tonight'){const crown=mesh(new THREE.TorusKnotGeometry(.14,.04,40,8),gold.clone(),top+.65);crown.name='collector-crown'}
 }else if(p.modelType==='cosmos'){
  cylinder(radius*.51,radius*.65,.12,top+.06,silver);cylinder(radius*.54,radius*.54,.15,top+.19,silver.clone());
  const ring=mesh(new THREE.TorusGeometry(radius*.72,radius*.072,12,64),silver.clone(),top+.47);ring.rotation.set(.55,.15,.28);ring.name='metal-orbit-cap';
 }else if(p.modelType==='seasons'){
  cylinder(radius*.20,radius*.22,.07,top+.03,silver);
  const leaf=[new THREE.Vector2(radius*.18,top+.06),new THREE.Vector2(radius*.34,top+.26),new THREE.Vector2(radius*.30,top+.49),new THREE.Vector2(0,1.35)];
  mesh(new THREE.LatheGeometry(leaf,48),new THREE.MeshPhysicalMaterial({color:p.capColor||p.color,metalness:.55,roughness:.25,clearcoat:1})).name='leaf-shaped-cap';
 }else{
  cylinder(radius*.17,radius*.19,.065,top+.02,silver);
  const stopper=[new THREE.Vector2(radius*.14,top+.055),new THREE.Vector2(radius*.23,top+.17),new THREE.Vector2(0,1.40)];
  mesh(new THREE.LatheGeometry(stopper,24),new THREE.MeshPhysicalMaterial({color:0xd4dce0,metalness:.2,roughness:.11,clearcoat:1,transparent:true,opacity:.75})).name='crystal-drop-stopper';
 }
 model.scale.setScalar(1);model.position.y=0;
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
  disposeModel();model.rotation.set(0,0,0);
  if(p.modelType&&p.modelType!=='sojourn'){
   buildProfileBottle(base,p);camera.position.set(2.5,1.1,6.2);controls.target.set(0,0,0);controls.update();status.hidden=true;dialog.dataset.ready='true';dialog.dataset.model=p.modelType;dialog.dataset.surfaces=JSON.stringify(model.children.map(m=>m.name).filter(Boolean));render();return;
  }
  const glass=new THREE.MeshPhysicalMaterial({color:0xf6f0dd,metalness:0,roughness:.12,transparent:true,opacity:.23,depthWrite:false,ior:1.5,clearcoat:1,envMapIntensity:.8,side:THREE.DoubleSide});
  mesh(bevelBox(1.43,1.86,.866,.045),glass,-.43);
  const liquid=new THREE.MeshPhysicalMaterial({color:p.color,metalness:0,roughness:.24,ior:1.36,clearcoat:1,envMapIntensity:.55});mesh(bevelBox(1.22,1.57,.58,.055),liquid,-.37);
  // Keep the original front artwork as a decal; the sides and back have real volume.
  const bodyStart=p.collector?.48:.30;
  const frontMap=mapPart(base,p,.025,bodyStart,.95,1-bodyStart-.015);
  mesh(new THREE.PlaneGeometry(1.40,1.84),new THREE.MeshBasicMaterial({map:frontMap,transparent:true,alphaTest:.04,toneMapped:false,side:THREE.FrontSide}),-.43,.433);
  finishBody(base,p,glass);
  const bronze=new THREE.MeshStandardMaterial({color:0x6f5c3e,metalness:.72,roughness:.4});
  mesh(new THREE.CylinderGeometry(.25,.30,.16,48),bronze,.59);mesh(new THREE.CylinderGeometry(.24,.24,.25,48),bronze.clone(),.78);
  const noise=new Uint8Array(64*64*4);for(let y=0;y<64;y++)for(let x=0;x<64;x++){const i=(y*64+x)*4,v=100+Math.sin(x*91.7+y*23.1)*24+Math.sin(y*2.4)*30;noise[i]=noise[i+1]=noise[i+2]=v;noise[i+3]=255}const stoneMap=new THREE.DataTexture(noise,64,64);stoneMap.wrapS=stoneMap.wrapT=THREE.RepeatWrapping;stoneMap.needsUpdate=true;
  const stone=new THREE.MeshStandardMaterial({color:0x5f5542,bumpMap:stoneMap,bumpScale:.045,roughness:.85,metalness:.2});
  mesh(bevelBox(.72,.14,.57,.025),stone,.94);mesh(bevelBox(.92,.14,.68,.025),stone.clone(),1.07);mesh(bevelBox(1.08,.20,.78,.025),stone.clone(),1.23);
  const seam=new THREE.MeshStandardMaterial({color:0x3e392e,roughness:.8});mesh(bevelBox(1.06,.027,.77,.008),seam,1.13);
  // Front cap layers retain the weathered finish from the supplied bottle image.
  const capOffset=p.collector?.25:0,capScale=p.collector?.76:1;
  for(const [w,h,y,z,x,sy,sw,sh] of [[1.08,.20,1.23,.416,.14,0,.72,.09],[.92,.14,1.07,.366,.20,.09,.60,.065],[.72,.14,.94,.311,.265,.155,.47,.065]]){
   mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:mapPart(base,p,x,capOffset+sy*capScale,sw,sh*capScale),transparent:true,alphaTest:.08,toneMapped:false}),y,z);
  }
  finishCap(base,p,stone);
  if(p.id==='sunandmoon'){
   const dark=new THREE.MeshPhysicalMaterial({color:0x27190d,roughness:.2,transmission:.12,thickness:.4});mesh(bevelBox(1.20,.72,.57,.04),dark,-.79);
  }
  if(p.collector){
   for(let i=0;i<3;i++){const bar=mesh(bevelBox(.50,.07,.10,.015),bronze.clone(),1.48+i*.19);bar.rotation.z=(i%2?-.58:.58)}model.scale.setScalar(.88);model.position.y=-.10;
  }else{model.scale.setScalar(1);model.position.y=0}
  camera.position.set(2.5,1.1,6.2);controls.target.set(0,0,0);controls.update();status.hidden=true;dialog.dataset.ready='true';dialog.dataset.surfaces=JSON.stringify(model.children.map(m=>m.name).filter(Boolean));render();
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
 dialog.querySelector('.sj-close').hidden=true;
 await show(item);
 return dialog.dataset.ready==='true';
}
