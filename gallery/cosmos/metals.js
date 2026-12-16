import * as T from '../../fragrance-finder/assets/sojourn-3d/three.module.js';

// The palette is authored in display space. The render passes keep extended
// highlights until the final screen pass, including on non-HDR devices.
const meshVertex=`
varying vec3 local, world, N;
varying vec2 tex;
void main(){
  vec4 object=vec4(position,1.);
  vec3 n=normal;
  #ifdef USE_INSTANCING
    object=instanceMatrix*object;
    mat3 basis=mat3(instanceMatrix);
    n=basis*(normal/vec3(dot(basis[0],basis[0]),dot(basis[1],basis[1]),dot(basis[2],basis[2])));
  #endif
  vec4 p=modelMatrix*object;
  local=object.xyz; world=p.xyz;
  N=normalize((vec4(normalMatrix*n,0.)*viewMatrix).xyz);
  tex=uv;
  gl_Position=projectionMatrix*viewMatrix*p;
}`;
const common=`
uniform float clock, energy;
uniform vec3 key;
uniform sampler2D randomField;
varying vec3 local, world, N;
varying vec2 tex;
float sq(float x){return x*x;}
float grain(vec3 p){
  vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  vec2 uv=i.xy+vec2(31.,73.)*i.z+f.xy;
  vec2 g=texture2D(randomField,(uv+.5)/256.).rg;
  return mix(g.r,g.g,f.z);
}
float turbulent(vec3 p){
  float f=grain(p);
  p=p.yzx*2.07+13.1; f+=.5*grain(p);
  p=p.zxy*2.21-5.6; f+=.25*grain(p);
  p=p.yxz*2.04+29.2; f+=.125*grain(p);
  return f*.5333;
}
vec3 studio(vec3 r){
  float v=r.y+.23*r.x;
  vec3 light=mix(vec3(.045,.042,.064),vec3(.335,.41,.54),smoothstep(-.66,.8,v));
  light+=vec3(1.35,1.01,.64)*exp(-sq((v-.1)*15.));
  light+=vec3(.6,.81,1.)*exp(-sq((r.x-r.z*.27+.53)*23.));
  light+=vec3(2.1,1.82,1.4)*pow(max(dot(normalize(vec3(.74,.57,.31)),r),0.),58.);
  light*=1.-.79*exp(-sq((r.y-.44)*9.));
  return light;
}
`;
const screen=`varying vec2 st;
void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}`;
export function foundry(renderer,random){
  const data=new Uint8Array(256*256*4);
  for(let j=0;j<data.length;j+=4)data[j]=random()*256;
  for(let j=0;j<65536;j++)data[4*j+1]=data[4*((j+73*256)&65280)+4*((j+31)&255)];
  const noise=new T.DataTexture(data,256,256);
  noise.wrapS=noise.wrapT=T.RepeatWrapping;noise.magFilter=noise.minFilter=T.LinearFilter;noise.needsUpdate=true;
  const clock={value:0},key={value:new T.Vector3()},energy={value:1};
  const field={clock,key,energy,randomField:{value:noise}};
  const shader=(fragment,uniforms={},options={})=>new T.ShaderMaterial({
    uniforms:{...field,...uniforms},vertexShader:meshVertex,fragmentShader:common+fragment,...options
  });
  function alloy(hex,aged=.2){
    return shader(`
      uniform vec3 tint;
      uniform float wear;
      void main(){
        vec3 V=normalize(cameraPosition-world);
        vec3 l=key-world;
        vec3 L=normalize(l);
        vec3 n=normalize(N);
        if(!gl_FrontFacing)n=-n;
        vec3 R=reflect(-V,n);
        float f=pow(1.-clamp(dot(n,V),0.,1.),3.);
        float brush=grain(local*vec3(96.,176.,140.))-.5;
        float lambert=max(.0,dot(n,L));
        float nearLight=1./(.84+.26*dot(l,l));
        float glint=pow(max(0.,dot(R,L)),92.);
        vec3 bronze=tint*(.138+.32*lambert+.63*studio(R));
        bronze+=mix(tint,vec3(1.),.67)*(.65*f+.29*pow(max(0.,R.y),15.));
        bronze+=vec3(1.,.83,.51)*nearLight*(.57*lambert+3.*glint)*energy;
        bronze*=1.+wear*brush;
        gl_FragColor=vec4(bronze,1.);
      }`,{tint:{value:new T.Color(hex).convertLinearToSRGB()},wear:{value:aged}},{side:T.DoubleSide});
  }
  // The sun and its satellites use the same narrow palette and curved
  // hatching as the printed moon. Keep the strokes legible at small sizes.
  function stone(id){
    const metals=[0xcfa075,0x95b6ce,0xe2b28a,0x9fbeb7,0xbac2d9,0xf4c175];
    return shader(`
      uniform float kind;
      uniform vec3 pigment;
      void main(){
        vec3 p=normalize(local),n=normalize(N),V=normalize(cameraPosition-world);
        float z=clamp(dot(n,V),0.,1.);
        float rim=1.-smoothstep(.03,.27,z);
        float paper=grain(p*97.);
        float textureValue=turbulent(p*4.7+.03*clock);
        float vein=turbulent(p*12.6+textureValue*1.87);
        float y=n.y+.27*n.x-.16*z;
        float line=(y+.036*textureValue)*(kind>4.5?43.:12.);
        float cut=smoothstep(-.78,.63,cos(6.283*line+.43*paper));
        float hatch=mix(.44,cut,1.-smoothstep(.24,.65,fwidth(line)));
        vec3 ink=vec3(.022,.051,.095);
        float light=dot(n,normalize(key-world));
        float value=smoothstep(-.26,.53,light+.32*vein);
        vec3 col=mix(ink,pigment,(.13+.87*value)*(.32+.42*hatch+.27*vein+.18*paper));
        col+=pigment*rim*(.31+.32*value);
        if(kind>4.5){
          float patina=.54*textureValue+.46*vein;
          float tone=.42+.37*patina+.145*hatch+.096*paper;
          col=mix(vec3(.42,.198,.069),pigment,tone);
          col+=vec3(.41,.318,.203)*smoothstep(.49,.81,patina);
          col+=vec3(.35,.31,.245)*rim;
        }
        gl_FragColor=vec4(col,1.);
      }`,{kind:{value:id},pigment:{value:new T.Color(metals[id]).convertLinearToSRGB()}});
  }
  // Seed a sky on the GPU once; foreground particles have independent depth.
  const skyTarget=new T.WebGLRenderTarget(1792,1088,{depthBuffer:false});
  const quad=new T.Mesh(new T.PlaneGeometry(2,2));
  quad.frustumCulled=false;
  const ortho=new T.Camera();
  const atlas=new T.ShaderMaterial({uniforms:field,vertexShader:screen,
    fragmentShader:common+`
    varying vec2 st;
    void main(){
      vec2 uv=st-.5;
      vec3 p=vec3(uv.x*4.,2.7*uv.y,11.49);
      float a=turbulent(p);
      float b=turbulent(p*2.51+a*1.7);
      float dust=turbulent(p*13.2+b*2.1);
      float height=uv.y-uv.x*.445-.084*sin(6.*uv.x)-.22*(b-.48);
      float core=exp(-sq(height*7.1));
      float veil=exp(-sq(height*2.15));
      float vein=pow(max(.0,1.-abs(b-.56)),14.)*dust;
      vec3 space=vec3(.008,.017,.047)+vec3(.016,.039,.094)*veil;
      space+=vec3(.055,.095,.185)*a*a;
      space+=vec3(.126,.233,.39)*core*(.2*vein+.65*dust+.28*b);
      space+=vec3(.29,.236,.155)*vein*pow(core,3.)*.82;
      space*=.59+.57*smoothstep(.3,.67,dust+.13*b);
      for(int j=0;j<3;j++){
        vec2 grid=gl_FragCoord.xy/(float(j)*4.+4.);
        vec2 r=texture2D(randomField,(mod(floor(grid),256.)+.5)/256.).rg;
        float spot=length(fract(grid)-.11-.78*r);
        float intensity=pow(r.x,11.)*(.5+core*1.3);
        space+=vec3(.82,.88,1.)*exp(-sq(spot*(6.+5.*float(j))))*intensity;
      }
      gl_FragColor=vec4(space,1.);
    }`});
  quad.material=atlas;
  renderer.setRenderTarget(skyTarget);renderer.render(quad,ortho);renderer.setRenderTarget(null);atlas.dispose();
  const sky=new T.Mesh(quad.geometry,new T.ShaderMaterial({
    uniforms:{atlas:{value:skyTarget.texture},offset:{value:new T.Vector2()},scale:{value:new T.Vector2()},dim:{value:1}},
    vertexShader:screen,depthWrite:false,depthTest:false,
    fragmentShader:`varying vec2 st;uniform sampler2D atlas;uniform vec2 scale,offset;uniform float dim;
      void main(){gl_FragColor=vec4(texture2D(atlas,.5+offset+(st-.5)*scale).rgb*dim,1.);}`
  }));
  sky.frustumCulled=false;sky.renderOrder=-1000;
  const hdr=renderer.extensions.has('EXT_color_buffer_float');
  const frame=new T.WebGLRenderTarget(1,1,{type:hdr?T.HalfFloatType:T.UnsignedByteType,depthBuffer:true});
  const blur=new T.WebGLRenderTarget(1,1,{depthBuffer:false});
  const blurY=blur.clone();
  const diffusion=new T.ShaderMaterial({vertexShader:screen,
    uniforms:{image:{value:null},axis:{value:new T.Vector2()},first:{value:0}},
    fragmentShader:`varying vec2 st;uniform sampler2D image;uniform vec2 axis;uniform float first;
    void main(){
      vec3 light=vec3(0.);
      for(int j=-6;j<=6;j++){
        vec3 c=texture2D(image,st+axis*float(j)).rgb;
        float v=max(c.r,max(c.g,c.b));
        light+=c*mix(1.,smoothstep(.38,.96,v),first)*exp(-.074*float(j*j));
      }
      gl_FragColor=vec4(light*.155,1.);
    }`});
  const finish=new T.ShaderMaterial({vertexShader:screen,
    uniforms:{image:{value:frame.texture},halation:{value:blurY.texture},clock},
    fragmentShader:`varying vec2 st;uniform sampler2D image,halation;uniform float clock;
    void main(){
      vec3 color=texture2D(image,st).rgb;
      vec3 haze=texture2D(halation,st).rgb;
      float vignette=smoothstep(.08,.67,dot(st-.5,st-.5));
      float dither=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))+floor(clock*12.)*.003))-.5;
      color+=haze*.31;
      color*=1.-.44*vignette;
      color=mix(color,.77+.23*(1.-exp(-4.1*(color-.77))),step(.77,color));
      gl_FragColor=vec4(color+dither*.024,1.);
    }`});
  function size(w,h){
    frame.setSize(w,h);
    blur.setSize(Math.ceil(w/4),Math.ceil(h/4));
    blurY.setSize(blur.width,blur.height);
    const aspect=w/h/(1792/1088);
    sky.material.uniforms.scale.value.set(.91*Math.min(1,aspect),.91*Math.min(1,1/aspect));
  }
  function expose(scene,camera){
    renderer.setRenderTarget(frame);renderer.clear();renderer.render(scene,camera);
    quad.material=diffusion;
    const pass=diffusion.uniforms;
    pass.image.value=frame.texture;pass.first.value=1;pass.axis.value.set(.78/blur.width,0);
    renderer.setRenderTarget(blur);renderer.render(quad,ortho);
    pass.image.value=blur.texture;pass.first.value=0;pass.axis.value.set(0,.78/blur.height);
    renderer.setRenderTarget(blurY);renderer.render(quad,ortho);
    quad.material=finish;renderer.setRenderTarget(null);renderer.render(quad,ortho);
  }
  return {field,sky,shader,stone,alloy,size,expose};
}
