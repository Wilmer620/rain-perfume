import * as THREE from './vendor/three.module.min.js';
export class RainField {
 constructor(){
  this.renderer=new THREE.WebGLRenderer({alpha:true,antialias:false,powerPreference:'low-power'});this.renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));this.renderer.setClearColor(0x000000,0);this.renderer.domElement.className='living-particles';this.renderer.domElement.setAttribute('aria-hidden','true');
  this.scene=new THREE.Scene();this.camera=new THREE.PerspectiveCamera(38,1,.1,30);this.camera.position.z=5.5;this.group=new THREE.Group();this.scene.add(this.group);
  const count=720,seeds=new Float32Array(count*3),positions=new Float32Array(count*3);let seed=937;
  for(let i=0;i<count*3;i++){seed=(seed*16807)%2147483647;seeds[i]=seed/2147483647;}
  const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.BufferAttribute(positions,3));geometry.setAttribute('aSeed',new THREE.BufferAttribute(seeds,3));
  this.material=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uTime:{value:0},uMode:{value:0},uPhase:{value:0},uBurst:{value:0},uAlpha:{value:.7},uColor:{value:new THREE.Color('#b8943e')}},vertexShader:`
   attribute vec3 aSeed;uniform float uTime,uMode,uPhase,uBurst;varying float vAlpha;varying float vRain;
   void main(){float theta=aSeed.x*6.283185+uTime*(.13+aSeed.y*.07);float radius=.7+aSeed.y*.72;float y=(aSeed.z-.5)*2.65;float x=cos(theta)*radius;float z=sin(theta)*radius;
    if(uMode<.5){y=sin(theta*2.+aSeed.z*5.)*.23+(aSeed.z-.5)*2.2;}
    else if(uMode<1.5){x=cos(theta)*radius*(.8+sin(y+uTime*.2)*.2);z=sin(theta+y)*radius;}
    else if(uMode<2.5){y=fract(aSeed.z+uTime*.08)*2.8-1.4;theta+=y*2.;x=cos(theta)*radius;z=sin(theta)*radius;}
    else if(uMode<3.5){float band=floor(aSeed.z*3.);y=sin(theta)*(.3+band*.13)+(band-1.)*.48;x=cos(theta)*radius;z=sin(theta)*radius;}
    else if(uMode<4.5){y=1.4-fract(aSeed.z+uTime*.045)*2.8;x+=sin(y*1.4+uTime*.2)*.22;}
    else{y=1.5-fract(aSeed.z+uTime*.13)*3.;x=(aSeed.x-.5)*2.8+sin(y)*.1;z=(aSeed.y-.5)*2.;}
    float depth=uPhase*.5;
    float breath=sin(uTime*(.5-.2*depth)+aSeed.z*6.28);
    theta=.24*breath*(1.-depth);
    vec2 orbit=mat2(cos(theta),-sin(theta),sin(theta),cos(theta))*vec2(x,z);
    x=orbit.x*(.88+.2*depth);z=orbit.y;
    y=mix(y,y*.30-.42,depth*.82);
    float phaseY=(1.-uPhase)*.37;y+=phaseY;float push=uBurst*(.2+aSeed.y*.45);x*=1.+push;z*=1.+push;y+=push*(aSeed.z-.5);
    vec4 mv=modelViewMatrix*vec4(x,y,z,1.);gl_Position=projectionMatrix*mv;gl_PointSize=clamp((2.+aSeed.y*2.7)*(4.5/-mv.z),1.,8.);vAlpha=.18+.65*aSeed.y;vRain=max(step(4.5,uMode),.7*(1.-depth));
   }`,fragmentShader:`uniform vec3 uColor;uniform float uAlpha;varying float vAlpha;varying float vRain;void main(){vec2 q=gl_PointCoord-.5;q.x*=1.+vRain*2.;float d=length(q);if(d>.5)discard;float a=(1.-smoothstep(.05,.5,d))*vAlpha*uAlpha;gl_FragColor=vec4(uColor,a);#include <colorspace_fragment>}`.replace(';#include',';\n#include')});
  this.points=new THREE.Points(geometry,this.material);this.group.add(this.points);this.running=false;this.paused=false;this.target={x:0,y:0};this.clock=0;this.burst=0;this.last=0;
  this.motion=matchMedia('(prefers-reduced-motion: reduce)');this.motion.addEventListener('change',()=>this.refresh());document.addEventListener('visibilitychange',()=>this.refresh());
  this.observer=new IntersectionObserver(entries=>{this.visible=entries[0]?.isIntersecting;this.refresh();});this.resizeObserver=new ResizeObserver(()=>this.resize());
  this.renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();this.lost=true;this.stop();if(this.stage)this.stage.dataset.renderer='fallback';});
  this.renderer.domElement.addEventListener('webglcontextrestored',()=>{this.lost=false;this.refresh();});
 }
 attach(stage,mode,color,persistent=false){if(this.stage!==stage){this.observer.disconnect();this.resizeObserver.disconnect();this.stage=stage;stage.append(this.renderer.domElement);this.observer.observe(stage);this.resizeObserver.observe(stage);this.visible=true;this.resize();}this.persistent=persistent;this.until=performance.now()+1800;this.material.uniforms.uMode.value=mode;this.material.uniforms.uColor.value.set(color);stage.dataset.renderer='webgl';this.paused=false;this.refresh();}
 resize(){if(!this.stage)return;const w=this.stage.clientWidth,h=this.stage.clientHeight;if(!w||!h)return;this.renderer.setSize(w,h,false);this.camera.aspect=w/h;this.camera.updateProjectionMatrix();}
 point(x,y){this.target={x,y};this.until=performance.now()+1600;this.refresh();}
 phase(n){this.material.uniforms.uPhase.value=n;this.pulse();}
 pulse(){this.burst=1;this.until=performance.now()+1800;this.refresh();}
 pause(value){this.paused=value;this.refresh();}
 detach(){this.stop();this.observer.disconnect();this.resizeObserver.disconnect();this.renderer.domElement.remove();this.stage=null;}
 refresh(){if(!this.stage||document.hidden||this.motion.matches||this.paused||!this.visible||this.lost){this.stop();return;}if(!this.running){this.running=true;this.last=performance.now();this.frame=requestAnimationFrame(t=>this.tick(t));}}
 stop(){cancelAnimationFrame(this.frame);this.running=false;}
 tick(now){if(!this.running)return;const dt=Math.min((now-this.last)/1000,.05);this.last=now;this.clock+=dt;const k=1-Math.exp(-dt*6);this.group.rotation.y+=(this.target.x*.25-this.group.rotation.y)*k;this.group.rotation.x+=(-this.target.y*.13-this.group.rotation.x)*k;this.burst*=Math.exp(-dt*2.8);this.material.uniforms.uTime.value=this.clock;this.material.uniforms.uBurst.value=this.burst;this.renderer.render(this.scene,this.camera);if(!this.persistent&&now>this.until){this.stop();return;}this.frame=requestAnimationFrame(t=>this.tick(t));}
 dispose(){this.detach();this.points.geometry.dispose();this.material.dispose();this.renderer.dispose();}
}
