// One turn = one minute. The close shot covers a full orbit in four
// equal beats. The rates at the two cuts match the adjacent Hermite curves.
function clockSeconds(t,crest){
  const TAU=2*Math.PI;
  const unit=(a,b)=>Math.max(0,Math.min(1,(t-a)/(b-a)));
  const ramp=(x,y,a,b,r0,r1)=>{
    const u=unit(a,b),v=1-u;
    return x+(y-x)*u*u*(3-2*u)+(b-a)*u*v*(v*r0-u*r1);
  };
  const rate=60*.55/1.12;
  if(t<7.04)return ramp(-120,0,6.06,7.04,0,rate);
  if(t<8.16){
    const f=unit(7.04,8.16);
    return 60*(f-.45*Math.sin(4*TAU*f)/(4*TAU));
  }
  if(t<9.24)return ramp(60,126,8.16,9.24,rate,1.45);
  // Two small kicks ride on a continuously moving hand.
  if(t<9.915){
    const tick=a=>ramp(0,.45,a,a+.132,0,0);
    return ramp(126,127.1,9.24,9.915,1.45,1.95)+tick(9.302)+tick(9.686);
  }
  // A full revolution opens the case. Its last eight seconds stay
  // recorded on the rim, easing through the last mark without a stop.
  return 128+ramp(0,68,9.915,crest,1.95,2.1)+ramp(0,1,crest,crest+.38,2.1,0);
}

function watchPositions(t,time,spread,trains){
  const turns=time/60,a=2*Math.PI*turns;
  const orbits=trains.map(({radius,size,period,rest})=>{
    const angle=rest+2*Math.PI*(time-196)/(60*period);
    return {x:radius*Math.sin(angle),y:-radius*Math.cos(angle),size,angle,radius};
  });
  const move=(start,stop)=>{
    const u=Math.max(0,Math.min(1,(t-start)/(stop-start)));
    return u*u*(3-2*u);
  };
  return {
    turns,orbits,spread,x:72.6*Math.sin(a),y:-72.6*Math.cos(a),
    pan:-.336+.592*move(5.65,8.33)-.292*move(8.26,9.69),
    rake:-.133+.34*move(6.68,8.51)-.164*move(8.51,9.71)
  };
}

// Orthographic relief of the watch. All dimensions are in the 1024-unit
// dial's coordinates. Positive z comes out of the dial towards the viewer.
const watchFragment=`#version 300 es
precision highp float;
uniform sampler2D dial, chapter;
uniform vec4 area;
uniform vec3 stones[3];
uniform vec2 seconds, look;
uniform float turns, pixel, settle;
in vec2 uv;
out vec4 paint;
const float pi=3.14159265359, tau=2.*pi;
const vec3 leaf=vec3(.99,.775,.428), pale=vec3(1.,.933,.75);
const vec2 centre=vec2(-135.,143.);
mat2 rotate2(float a){
  float c=cos(a),s=sin(a);
  return mat2(c,s,-s,c);
}
float sat(float x){return clamp(x,0.,1.);}
float square(float x){return x*x;}
float bloom(float d,float r){return exp(-square(d/r));}
float cut(float d,float w){return 1.-smoothstep(-.61*pixel,.61*pixel,abs(d)-w);}
float hash(vec3 p){
  p=fract(p*vec3(.1031,.11369,.13787));
  p+=dot(p,p.yzx+19.19);
  return fract((p.x+p.y)*p.z);
}
// A long strip softbox and a small opposing light are reflected in every
// polished edge, including those cut into the enamel.
float studio(vec3 n,vec3 eye){
  vec3 r=reflect(-eye,n);
  float pane=bloom(r.x+.36*r.y+.49,.104)*bloom(r.y+.36,.69);
  float bar=bloom(r.x-.48*r.y-.7,.067)*bloom(r.y-.1,.43);
  return pane+.48*bar+.38*bloom(r.y+.36,.062)*bloom(r.x+.34,.54);
}
vec3 bronze(vec3 n,vec3 sun,vec3 eye){
  float k=sat(dot(n,sun));
  float edge=pow(1.-sat(dot(n,eye)),3.);
  return mix(vec3(.195,.095,.042),leaf,.12+.79*k)
    +pale*(.71*studio(n,eye)+.3*edge);
}
float phaseOf(vec2 p){
  return fract(atan(p.x,-p.y+.00001)/tau+1.);
}
float lightSlot(float angle,float count,float width){
  float d=fract(angle*count+.5)-.5;
  return 1.-smoothstep(width,width+.068,abs(d));
}
// The three planets on the main dial cast shadows into the enamel.
vec3 jewel(vec3 base,vec2 p,vec3 ball,vec3 sun,vec3 eye,vec3 pigment,float spin){
  vec2 d=p-ball.xy;
  float r=ball.z;
  if(max(abs(d.x),abs(d.y))>r*2.1)return base;
  float ao=length(d+sun.xy*r*.52);
  base*=.38+.62*smoothstep(.49,1.53,ao/r);
  float l=length(d);
  base+=pigment*.17*bloom(l-r*1.15,r*.31);
  if(l>r+pixel)return base;
  vec3 n=vec3(d/r,sqrt(max(0.,1.-square(l/r))));
  float k=dot(n,sun);
  vec2 a=rotate2(spin)*vec2(n.x,n.z);
  float strata=.5+.5*sin(17.*n.y+sin(5.*a.x+2.*a.y)+sin(6.*n.y));
  vec3 stone=mix(pigment*.79,mix(pigment,pale,.29),strata);
  vec3 enamel=vec3(.027,.049,.102)+stone*(.16+.82*smoothstep(-.38,1.,k));
  enamel+=pale*(.59*studio(n,eye)+.38*pow(sat(dot(n,normalize(sun+eye))),94.));
  enamel+=leaf*.51*pow(1.-sat(n.z),2.4);
  return mix(base,enamel,1.-smoothstep(-pixel*.52,pixel*.52,l-r));
}
// Radial bevel, brushed with the tool travelling around the spindle.
vec3 lip(vec3 base,vec2 p,float r,float axis,float width,vec3 sun,vec3 eye){
  float d=(r-axis)/width;
  if(abs(d)>1.+pixel/width)return base;
  vec3 n=normalize(vec3(p*(d*1.76/max(.1,r)),1.));
  vec3 colour=bronze(n,sun,eye);
  float brush=sin(31.*d+2.*sin(p.x*.17));
  colour*=1.+.08*brush*(1.-smoothstep(.15,.71,pixel));
  return mix(base,colour,cut(r-axis,width));
}
void main(){
  vec2 p=area.xy+uv*area.zw;
  float r=length(p);
  if(r>498.){paint=vec4(0.);return;}
  vec3 sun=normalize(vec3(-.58+.31*look.x,-.67+.23*look.y,.934));
  vec3 eye=normalize(vec3(look-p*.00029,1.));
  float lod=max(0.,log2(2.*pixel));
  vec4 printInk=textureLod(dial,.5+p/1024.,lod);
  vec3 colour=printInk.rgb;
  vec2 q=p-centre;
  float d=length(q);
  float tooth=hash(vec3(floor(p*7.),.65))-.5;
  float reflection=p.x+.427*p.y-820.*look.x;
  float silk=bloom(reflection,103.);
  // The lit side of every incision is opposite its occluded side.
  if(d>98.){
    vec2 dir=vec2(.65,.76)*max(.52,.53*pixel);
    vec3 etched=textureLod(dial,.5+(p-dir)/1024.,lod).rgb-
                textureLod(dial,.5+(p+dir)/1024.,lod).rgb;
    colour+=leaf*dot(etched,vec3(.081,.18,.04));
    colour*=.958+.15*silk+.08*tooth;
    colour=lip(colour,p,r,478.,3.2,sun,eye);
    colour=lip(colour,p,r,452.,1.82,sun,eye);
    colour=lip(colour,p,r,389.,1.94,sun,eye);
    colour=lip(colour,p,r,317.,3.42,sun,eye);
    colour+=pale*silk*.09*smoothstep(.18,.62,colour.r);
    if(r<301.){
      for(int j=0;j<3;j++){
        vec3 ball=stones[j];
        float h=length(ball.xy);
        float gap=atan(p.x*ball.y-p.y*ball.x,dot(p,ball.xy)+.0001);
        float wake=exp(-4.*abs(gap))*smoothstep(-.016,.026,gap);
        colour+=leaf*cut(r-h,1.01)*wake*.81;
        colour+=leaf*cut(abs(r-h)-4.17,.43)*bloom(gap,.24)*.56;
        vec3 tint=j==0?vec3(.21,.72,.71):j==1?vec3(.80,.345,.175):vec3(.68,.72,.872);
        colour=jewel(colour,p,ball,sun,eye,tint,turns*(2.1+float(j)));
      }
    }
    // Shadow of the recessed case and of the lunar register.
    colour*=.69+.31*smoothstep(96.,105.,length(q+sun.xy*3.22));
    colour*=.7+.3*smoothstep(120.,134.,length(p-vec2(137.,-145.)+sun.xy*6.));
  }
  if(d<101.){
    vec3 face=textureLod(chapter,.5+q/204.,max(0.,log2(5.*pixel))).rgb;
    face=lip(face,q,d,96.2,1.22,sun,eye);
    face=lip(face,q,d,92.9,1.79,sun,eye);
    face=lip(face,q,d,77.2,1.05,sun,eye);
    face=lip(face,q,d,68.2,1.09,sun,eye);
    face*=1.-.43*bloom(d-89.95,.95);
    face+=leaf*.043*silk;
    // A two-facet gold index runs in the small seconds track.
    float angle=phaseOf(q);
    float dt=fract(turns-angle+8.);
    float arc=smoothstep(.0,.008,dt)*(1.-smoothstep(.018,.25,dt));
    float light=bloom(length(q-seconds),15.);
    face+=leaf*cut(d-72.6,.79)*arc*.57;
    face+=pale*light*(.14+.36*cut(d-77.,1.1));
    face+=leaf*light*cut(d-85.,4.3)*lightSlot(angle,60.,.06)*.63;
    // Only the burnished edge moves across the engraved compass.
    if(d<68.){
      float sweep=dot(q,seconds/72.6);
      face+=pale*(.145*lightSlot(angle-turns,1.,.012)+.048*silk)
        *smoothstep(4.,45.,sweep)*smoothstep(.15,.65,face.r);
      face=lip(face,q,d,42.6,.51,sun,eye);
      face=lip(face,q,d,8.26,.68,sun,eye);
      face=jewel(face,q,vec3(0.,0.,4.5),sun,eye,vec3(.77,.094,.109),0.);
    }
    vec2 indexPos=rotate2(-turns*tau)*q+vec2(0.,72.6);
    float taper=2.51*min((indexPos.y+11.)/11.,(6.-indexPos.y)/6.);
    float arrow=abs(indexPos.x)-taper;
    vec3 inlay=mix(vec3(.69,.416,.195),pale,step(indexPos.x,0.));
    face=mix(face,inlay,1.-smoothstep(-.5*pixel,.5*pixel,arrow));
    face+=leaf*.62*cut(arrow,.25);
    face+=tooth*.026;
    colour=mix(face,colour,smoothstep(97.5,99.2,d));
  }
  // Weak travelling reflections on a shared sapphire crystal.
  float glass=reflection+125.*sin(look.y);
  colour+=vec3(.065,.086,.1)*(.39*bloom(glass,43.)+.18*bloom(glass-61.,9.));
  colour+=leaf*settle*.079*smoothstep(.315,.82,colour.r);
  paint=vec4(colour,printInk.a);
}`;

// Keep one offscreen context for the gallery. The large face is engraved
// once. On each frame the shader only works on the visible rectangle.
function castWatchRelief(){
  if(!window.WebGL2RenderingContext)return null;
  const target=document.createElement('canvas');
  const limit=Math.min(1440,Math.max(944,Math.round(Math.max(innerWidth,innerHeight)*devicePixelRatio)));
  target.width=target.height=limit;
  const gl=target.getContext('webgl2',{alpha:true,premultipliedAlpha:false,depth:false,antialias:false,stencil:false});
  if(!gl)return null;
  const program=gl.createProgram();
  const vert=`#version 300 es
    out vec2 uv;
    void main(){
      vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
      uv=vec2(p.x,1.-p.y);gl_Position=vec4(2.*p-1.,0.,1.);
    }`;
  for(const [kind,source]of [[gl.VERTEX_SHADER,vert],[gl.FRAGMENT_SHADER,watchFragment]]){
    const shader=gl.createShader(kind);
    gl.shaderSource(shader,source);gl.compileShader(shader);
    gl.attachShader(program,shader);gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS)){
    const log=gl.getAttachedShaders(program).map(s=>gl.getShaderInfoLog(s)).join(' ');
    console.warn('Astronomical dial shader unavailable',log,gl.getProgramInfoLog(program));
    gl.deleteProgram(program);return null;
  }
  gl.useProgram(program);
  const at=name=>gl.getUniformLocation(program,name);
  const face=[gl.createTexture(),gl.createTexture()];
  const area=at('area'),pixel=at('pixel'),stones=at('stones[0]'),eye=at('look');
  const index=at('seconds'),turns=at('turns'),settle=at('settle');
  const coordinates=new Float32Array(9);
  let uploaded=new WeakSet();
  target.addEventListener('webglcontextlost',()=>{uploaded=new WeakSet()});
  function upload(art){
    for(let i=0;i<2;i++){
      gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,face[i]);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,i?art.secondsFace:art.dial);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.uniform1i(at(i?'chapter':'dial'),i);
    }
    uploaded.add(art);
  }
  return (c,art,state)=>{
    if(gl.isContextLost())return false;
    if(!uploaded.has(art))upload(art);
    const inverse=c.getTransform().inverse();
    const W=c.canvas.width,H=c.canvas.height;
    const dx=inverse.a*W,dy=inverse.b*W,ex=inverse.c*H,ey=inverse.d*H;
    const left=Math.max(-501,Math.floor(inverse.e+Math.min(dx,0)+Math.min(ex,0))-2);
    const top=Math.max(-501,Math.floor(inverse.f+Math.min(dy,0)+Math.min(ey,0))-2);
    const width=Math.min(501,Math.ceil(inverse.e+Math.max(dx,0)+Math.max(ex,0))+2)-left;
    const height=Math.min(501,Math.ceil(inverse.f+Math.max(dy,0)+Math.max(ey,0))+2)-top;
    if(width<=0||height<=0)return true;
    const unit=Math.max(Math.hypot(inverse.a,inverse.b),width/limit,height/limit);
    const w=Math.min(limit,Math.ceil(width/unit)),h=Math.min(limit,Math.ceil(height/unit));
    gl.viewport(0,limit-h,w,h);
    gl.uniform4f(area,left,top,width,height);
    gl.uniform1f(pixel,unit);
    gl.uniform2f(eye,state.pan,state.rake);
    gl.uniform1f(turns,state.turns);
    gl.uniform1f(settle,state.spread);
    gl.uniform2f(index,state.x,state.y);
    state.orbits.forEach(({x,y,size},i)=>{
      coordinates[3*i]=x;coordinates[3*i+1]=y;coordinates[3*i+2]=size;
    });
    gl.uniform3fv(stones,coordinates);
    gl.drawArrays(gl.TRIANGLES,0,3);
    c.drawImage(target,0,0,w,h,left,top,width,height);
    return true;
  };
}

// The Canvas renderer follows the same time, beat and bearing centres.
function engravedWatch(c,art,state){
  const {PI,sin,cos}=Math,tau=2*PI;
  const {pan,turns,orbits}=state;
  const blue='#061225',light='#fff0bd';
  const image=(a,d)=>c.drawImage(a,-d/2,-d/2,d,d);
  function circle(x,y,r,colour){
    c.fillStyle=colour;c.beginPath();c.arc(x,y,r,0,tau);c.fill();
  }
  function line(p,col,width){
    c.lineWidth=width;c.strokeStyle=col;c.stroke(p);
  }
  function gem(x,y,r,col){
    const g=c.createRadialGradient(x-.48*r+pan*r,y-.58*r,.035*r,x,y,r);
    g.addColorStop(0,'#fff9d9');g.addColorStop(.23,col);g.addColorStop(.75,'#605044');g.addColorStop(1,'#0a1321');
    c.save();c.shadowColor='#000918d9';c.shadowBlur=r*.68;c.shadowOffsetX=r*.33;c.shadowOffsetY=r*.43;
    circle(x,y,r,g);c.restore();
    circle(x+(.54*pan-.33)*r,y-.46*r,.12*r,light);
  }
  image(art.dial,1024);
  orbits.forEach(({x,y,size,radius,angle},i)=>{
    const track=new Path2D();track.arc(0,0,radius,angle-PI/2-.39,angle-PI/2);
    line(track,'#ffda91b6',1.54);
    gem(x,y,size,['#63c5bf','#e38459','#c8d1e8'][i]);
  });
  c.save();c.translate(-135,143);image(art.secondsFace,204);
  gem(0,0,4.5,'#b3293a');
  const mark=new Path2D(),a=turns*tau-PI/2;
  mark.arc(0,0,72.6,a-1.35,a);
  line(mark,'#ffdf8e95',1.13);
  c.translate(state.x,state.y);c.rotate(turns*tau);
  const index=new Path2D('M0 -11 L2.51 0 L0 6 L-2.51 0Z');
  c.fillStyle='#b06a32';c.fill(index);line(index,'#f1c073',.49);
  c.fillStyle=light;c.fill(new Path2D('M0 -11 L0 6 L-2.51 0Z'));
  c.restore();
}

const watchEngines=new WeakMap();
function watchPainter(c){
  if(!watchEngines.has(c)){
    const render=castWatchRelief();
    watchEngines.set(c,(art,state)=>{
      if(!render||!render(c,art,state))engravedWatch(c,art,state);
    });
  }
  return watchEngines.get(c);
}
