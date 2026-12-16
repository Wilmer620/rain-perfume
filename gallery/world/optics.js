// Ray trace a convex, double-terminated cut of clear optical glass.
// Half-spaces supply the surface normals at both entry and exit, including
// total internal reflections. The live canvas is the transmitted environment.
function createOptics(){
  const view=document.createElement('canvas');
  const gl=view.getContext('webgl2',{alpha:true,premultipliedAlpha:false,antialias:false,preserveDrawingBuffer:true});
  if(!gl)return null;
  const program=gl.createProgram();
  function shader(type,source){
    const sh=gl.createShader(type);gl.shaderSource(sh,source);gl.compileShader(sh);
    if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));
    gl.attachShader(program,sh);
  }
  shader(gl.VERTEX_SHADER,`#version 300 es
  out vec2 pos;
  void main(){
    vec2 v=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);
    pos=v*vec2(.91,1.36);
    gl_Position=vec4(v,0.,1.);
  }`);
  shader(gl.FRAGMENT_SHADER,`#version 300 es
  precision highp float;
  in vec2 pos;
  out vec4 frag;
  uniform mat3 spin;
  uniform sampler2D back;
  uniform vec4 source;
  uniform float stage;
  const int count=32;
  uniform vec4 plane[count];
  float sq(float v){return v*v;}
  float fresnel(float co){
    return .043+.957*pow(1.-clamp(co,0.,1.),5.);
  }
  vec3 environment(vec3 pt,vec3 dir,float band){
    // Behind the piece the same real cloud or bottle is displaced by the exit ray.
    vec2 uv=source.xy+source.zw*(pt.xy+dir.xy*(1.46-.28*pt.z));
    vec2 chrom=dir.xy*band*source.zw;
    vec3 behind=vec3(texture(back,uv+chrom).r,texture(back,uv).g,texture(back,uv-chrom).b);
    // Reflections of the ground, the two dark sides of the studio and skylight.
    float up=.5+.5*dir.y;
    vec3 low=mix(vec3(.12,.155,.20),vec3(.12,.09,.08),stage);
    vec3 env=mix(low,vec3(.55,.65,.74),smoothstep(.18,.55,up));
    env=mix(env,vec3(.94,.975,1.),smoothstep(.49,.76,up));
    float pane=dir.x+.23*dir.y;
    env*=.24+.76*smoothstep(.002,.065,abs(pane+.61));
    env*=.36+.64*smoothstep(.01,.05,abs(pane-.81));
    env+=vec3(1.,.96,.88)*(1.8*exp(-sq((pane+.47)*26.))+.86*exp(-sq((pane-.64)*19.)));
    env+=vec3(1.,.96,.87)*8.*pow(max(0.,dot(dir,normalize(vec3(-.88,.46,.25)))),84.);
    float screen=smoothstep(-.21,.53,-dir.z);
    return mix(env,behind*behind,screen);
  }
  void main(){
    vec3 o=spin*vec3(pos,3.);
    vec3 d=spin*normalize(vec3(pos*.058,-1.));
    o-=spin*vec3(pos*.174,0.);
    mat3 inv=transpose(spin);
    float nearT=-10.,farT=10.;
    vec3 n=vec3(0.);
    for(int j=0;j<count;j++){
      vec4 f=plane[j];
      float den=dot(d,f.xyz);
      float t=(f.w-dot(o,f.xyz))/den;
      if(den<0. && t>nearT){nearT=t;n=f.xyz;}
      if(den>0.)farT=min(farT,t);
    }
    float distanceToEdge=farT-nearT;
    float coverage=smoothstep(-.5,.5,distanceToEdge/clamp(fwidth(distanceToEdge),.001,.057));
    if(coverage<=0. || nearT<0.){frag=vec4(0.);return;}
    vec3 p=o+nearT*d;
    float edge=10.;
    for(int j=0;j<count;j++){
      vec4 f=plane[j];
      if(dot(n,f.xyz)<.999)edge=min(edge,f.w-dot(p,f.xyz));
    }
    float bounce=fresnel(-dot(d,n));
    vec3 mirror=environment(inv*p,inv*reflect(d,n),.0);
    vec3 color=mirror*bounce;
    vec3 energy=vec3(1.-bounce);
    d=refract(d,n,1./1.49);
    for(int k=0;k<5;k++){
      float outT=10.;
      for(int j=0;j<count;j++){
        vec4 f=plane[j];
        float den=dot(d,f.xyz);
        if(den>.0001){
          float t=(f.w-dot(p,f.xyz))/den;
          if(t<outT){outT=t;n=f.xyz;}
        }
      }
      p+=d*outT;
      energy*=exp(-outT*vec3(.065,.035,.019));
      vec3 exitRay=refract(d,-n,1.49);
      if(dot(exitRay,exitRay)>.01){
        float r=fresnel(dot(exitRay,n));
        color+=energy*(1.-r)*environment(inv*p,inv*exitRay,.016+.009*float(k));
        energy*=r;
      }
      if(energy.b<.035)break;
      d=reflect(d,n);
    }
    color+=energy*vec3(.24,.29,.38);
    float gleam=1.-smoothstep(0.,.0045,edge);
    color=mix(color,vec3(1.,.985,.94),gleam*(.16+.57*mirror.r));
    frag=vec4(sqrt(max(vec3(0.),color)),coverage);
  }`);
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const loc=name=>gl.getUniformLocation(program,name);
  const planes=[];
  for(let k=0;k<8;k++){
    const theta=k*Math.PI/4;
    for(const [tilt,shift,r] of [[0,0,.504],[.84,.065,.997],[-.84,-.065,.997],[.34,Math.PI/8,.666]]){
      const a=theta+shift,l=Math.hypot(1,tilt);
      planes.push(Math.sin(a)/l,tilt/l,Math.cos(a)/l,r/l);
    }
  }
  gl.uniform4fv(loc('plane[0]'),planes);
  const rot=loc('spin'),src=loc('source'),stage=loc('stage');
  const tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);
  for(const param of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,param,gl.MIRRORED_REPEAT);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);
  view.width=396;view.height=592;gl.viewport(0,0,view.width,view.height);
  return (c,r,turn,back,ox,oy,unit)=>{
    if(gl.isContextLost())return false;
    const a=turn*.66,b=-.17+.20*Math.cos(turn*1.25),z=.125+.08*Math.sin(turn);
    const A=Math.cos(a),B=Math.cos(b),Z=Math.cos(z),S=Math.sin(a),T=Math.sin(b),U=Math.sin(z);
    gl.uniformMatrix3fv(rot,false,[A*Z-S*T*U,-B*U,S*Z+A*T*U,A*U+S*T*Z,B*Z,S*U-A*T*Z,-S*B,T,A*B]);
    gl.uniform1f(stage,unit===1?0:1);
    gl.uniform4f(src,ox/back.width,1-oy/back.height,r/(unit*back.width),r/(unit*back.height));
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,back);
    gl.drawArrays(gl.TRIANGLES,0,3);
    c.drawImage(view,-.91*r,-1.36*r,1.82*r,2.72*r);
    return true;
  };
}
