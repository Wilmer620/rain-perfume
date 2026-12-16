// A single take spans the entrance and the room. Only the tail repeats.
// Each loop point is measured from the beginning of its own journey.mp3.
window.rainContinuousScore=function(hall,base,controls){
 'use strict';
 const [arrival,repeat,title]={
  world:[13.53,43.75,'圣桑《水族馆》'],
  feast:[24,39.655,'柴可夫斯基《花之圆舞曲》'],
  seasons:[13,23.025,'维瓦尔第《四季》'],
  cosmos:[12,18.75,'霍尔斯特《行星组曲 · 金星》'],
  after:[14,32.65,'格里格《晨景》'],
  herbarium:[5.98,20.59,'德彪西《月光》'],
  sojourn:[23,23,'拉威尔《波莱罗》']
 }[hall];
 const memory='rain-gallery-muted';
 const AudioEngine=window.AudioContext||window.webkitAudioContext;
 const buffers=new Map();
 let ctx,output,active=null,sequence=0,request=null,muted=false,blocked=false;
 let pending=0,hidden=document.hidden;
 // The quieter waiting room and the individual close-ups share a common level.
 function trim(track){
  if(track==='journey'||hall==='sojourn'||hall==='seasons')return 1;
  if(hall==='feast'&&(track==='2'||track==='5'))return 1;
  return .85
 }
 let native=location.protocol==='file:'||!AudioEngine;
 try{muted=(localStorage.getItem(memory)??localStorage.getItem('rain-sojourn-muted'))==='1'}catch{}
 function paint(){
  const on=!muted&&!blocked,label=on?'关闭配乐':'开启配乐';
  for(const button of controls){
   button.title=label+' (M) · '+title;
   button.setAttribute('aria-label',label);
   button.setAttribute('aria-pressed',String(on))
  }
 }
 function source(track){
  return new URL(track+'.mp3?v='+(hall==='after'?'52':'50'),base).href
 }
 function prepare(){
  if(native||ctx)return;
  try{
   ctx=new AudioEngine({latencyHint:'interactive'});
   output=ctx.createGain();output.gain.value=muted?0:.74;
   output.connect(ctx.destination);
   ctx.onstatechange=()=>{
    if(hidden||native)return;
    if(ctx.state==='running'){
     const restart=blocked&&(!active||active.track!==request?.track);
     blocked=false;paint();
     if(restart&&!muted)begin()
    }else if(!muted){blocked=true;paint()}
   }
  }catch{native=true}
 }
 function buffer(track){
  if(!buffers.has(track)){
   const loading=fetch(source(track)).then(r=>{
    if(!r.ok)throw Error(r.status);
    return r.arrayBuffer()
   }).then(bytes=>ctx.decodeAudioData(bytes));
   buffers.set(track,loading);
   // Retain the long take and at most two bottle cues.
   const cuts=[...buffers.keys()].filter(k=>k!=='journey');
   if(cuts.length>2)buffers.delete(cuts[0])
  }
  return buffers.get(track)
 }
 function clock(cue){
  if(!cue.time)return 0;
  const t=cue.time();
  return Number.isFinite(t)?Math.max(0,t):0
 }
 function offset(cue){
  if(cue.scene==='room')return arrival;
  const t=clock(cue);
  if(cue.scene==='intro')return Math.min(t,arrival);
  return 0
 }
 function fade(gain,to,duration){
  const t=ctx.currentTime;
  if(gain.cancelAndHoldAtTime)gain.cancelAndHoldAtTime(t);
  else{const v=gain.value;gain.cancelScheduledValues(t);gain.setValueAtTime(v,t)}
  gain.linearRampToValueAtTime(to,t+duration)
 }
 function fileFade(a,to,duration){
  cancelAnimationFrame(a.ramp);
  const volume=a.volume,start=performance.now();
  function step(t){
   const p=Math.min(1,Math.max(0,(t-start)/(duration*1000)));
   a.volume=volume+(to-volume)*p;
   if(p<1)a.ramp=requestAnimationFrame(step);else if(!to)a.pause()
  }
  a.ramp=requestAnimationFrame(step)
 }
 function retire(old,duration){
  if(!old)return;
  if(old.media){
   old.media.onended=null;
   fileFade(old.media,0,duration);
   return
  }
  fade(old.gain,0,duration);
  old.node.stop(ctx.currentTime+duration+.015)
 }
 function sounding(cue,pos,at){
  const loop=cue.track==='journey'?repeat:0;
  return {track:cue.track,position(ahead=0){
   const x=pos+ctx.currentTime-at+ahead;
   return x<this.length?x:loop+(x-this.length)%(this.length-loop)
  }}
 }
 // Never use the close-up's short video loop as a transport clock.
 // Wait for a release in the playing take while the selected recording loads.
 function change(cue){
  if(!active||native!==!!active.media||active.scene==='intro'||cue.scene==='intro'||cue.track===active.track)return null;
  if(cue.auto&&cue.scene==='focus'){
   const phrase=window.rainTourRelease(hall,Number(cue.track)-1);
   if(phrase){
    // Decode during the camera move. The first blend starts as the bottle settles.
    let wait=Math.max(0,(cue.reveal-performance.now())/1000),pickup=phrase.pickup;
    if(hall==='sojourn'&&active.track==='journey'){
     // Preserve the snare pattern across the three-beat bars of Boléro.
     const beat=2.5/3,phase=active.position()+347.422+wait-pickup;
     const n=Math.round(phase/beat);
     wait=Math.max(0,wait+n*beat-phase);
     pickup+=(n%3)*beat
    }
    return {wait,offset:pickup,duration:phrase.duration,excerpt:true}
   }
  }
  if(cue.auto&&cue.scene==='room'&&active.scene==='focus'){
   const index=Number(active.track)-1,release=window.rainTourRelease(hall,index);
   const played=position(index);
   if(release&&played!=null&&Math.abs(played-release.at)<.45){
    const pickup=release.offset+(active.pickup-release.pickup);
    return {wait:0,offset:hall==='sojourn'?repeat+(pickup-repeat)%45:pickup,duration:release.duration}
   }
  }
  // A new selection can arrive while the preceding change is still audible.
  // Let that blend finish before looking for the next release.
  const ahead=native?0:Math.max(0,active.soloAt-ctx.currentTime-.45);
  const plan=window.rainPhraseChange(hall,active.track,cue.track,active.position(ahead),active.length,repeat);
  if(plan)plan.wait+=ahead;
  return plan
 }
 function startTake(cue,data,duration,id){
  const plan=change(cue);
  const at=ctx.currentTime+(plan?.wait||0);
  function schedule(){
   if(id!==sequence||muted||hidden)return;
   const left=at-ctx.currentTime;
   if(left>.26){pending=setTimeout(schedule,(left-.22)*1000);return}
   const when=Math.max(at,ctx.currentTime+(plan ? .032 : 0));
   const pos=plan ? plan.offset+when-at : offset(cue);
   const node=ctx.createBufferSource(),fader=ctx.createGain();
   node.buffer=data;node.loop=true;
   node.loopStart=cue.track==='journey'?repeat:0;
   node.loopEnd=data.duration;
   node.connect(fader);fader.connect(output);
   const voice=fader.gain,target=trim(cue.track);
   voice.setValueAtTime(0,when);
   if(plan){
    // Gentle S-curves. Slightly less overlap than equal power at the
    // release so two different melodic attacks never sound at full level.
    const out=active.gain;
    if(out.cancelAndHoldAtTime)out.cancelAndHoldAtTime(when);
    else out.cancelScheduledValues(when);
    out.setValueAtTime(trim(active.track),when);
    const span=plan.duration;
    for(let step=1;step<=24;step++){
     const t=step/24,phase=(.5-.5*Math.cos(Math.PI*t))*Math.PI/2;
     voice.linearRampToValueAtTime(target*Math.sin(phase)**1.24,when+span*t);
     out.linearRampToValueAtTime(trim(active.track)*Math.cos(phase)**1.24,when+span*t)
    }
    active.node.stop(when+span+.015)
   }else{
    voice.linearRampToValueAtTime(target,when+duration);
    retire(active,duration)
   }
   node.start(when,pos);
   active={...sounding(cue,pos,when),scene:cue.scene,length:data.duration,node,gain:voice,
    pickup:plan?.excerpt?plan.offset:null,
    soloAt:when+(plan?.duration||duration)};
   node.onended=()=>{node.disconnect();fader.disconnect()};
  }
  schedule()
 }
 // Direct file playback uses the same list of musical releases.
 async function playFile(cue,id,duration){
  const url=source(cue.track);
  let local;
  // A streaming HTTP response without byte ranges silently seeks to zero.
  // Make the short recording seekable before jumping to its phrase boundary.
  if(/^https?:/.test(url)){
   try{
    const response=await fetch(url);
    if(response.ok){
     const audio=await response.blob();
     if(id!==sequence||hidden||muted)return;
     local=URL.createObjectURL(audio)
    }
   }catch{/* Keep direct media playback available if fetch is unavailable. */}
  }
  if(id!==sequence||hidden||muted)return;
  const a=new Audio(local||url);
  if(local){
   const release=()=>URL.revokeObjectURL(local);
   a.addEventListener('loadeddata',release,{once:true});
   a.addEventListener('error',release,{once:true})
  }
  a.volume=0;a.preload='auto';a.loop=cue.track!=='journey';
  a.onended=()=>{
   if(active?.media!==a||hidden||muted)return;
   a.currentTime=repeat;a.play().catch(()=>{blocked=true;paint()})
  };
  a.onloadedmetadata=()=>{
   if(id!==sequence)return;
   const plan=change(cue);
   a.currentTime=plan?plan.offset:offset(cue);
   function play(){
    if(id!==sequence||hidden||muted)return;
    a.play().then(()=>{
     if(id!==sequence||hidden||muted){a.pause();return}
     if(cue.scene==='intro'&&Math.abs(a.currentTime-offset(cue))>.15)a.currentTime=offset(cue);
     retire(active,plan?.duration||duration);
     active={track:cue.track,scene:cue.scene,length:a.duration,media:a,position:()=>a.currentTime,
      pickup:plan?.excerpt?plan.offset:null};
     fileFade(a,.74*trim(cue.track),plan?.duration||duration)
    }).catch(()=>{if(id===sequence){blocked=true;paint()}})
   }
   if(plan)pending=setTimeout(play,plan.wait*1000);
   else play()
  };
  a.onerror=()=>{if(id===sequence){blocked=true;paint()}};
  a.load()
 }
 async function begin(realign=false){
  clearTimeout(pending);
  if(!request||muted||hidden)return;
  prepare();
  const cue=request,id=++sequence;
  const duration=realign ? .13 : cue.scene==='intro' ? .17 : active ? 1.05 : .46;
  if(native){playFile(cue,id,duration);return}
  let data;
  try{data=await buffer(cue.track)}catch{
   if(id===sequence){native=true;playFile(cue,id,duration)}
   return
  }
  if(id!==sequence||hidden||muted)return;
  if(ctx.state!=='running'){blocked=true;paint();return}
  // A heavy first paint can leave a running AudioContext at zero for a
  // few frames. Sample the picture clock only once both clocks are moving.
  if(cue.scene==='intro'&&cue.time){
   const deadline=performance.now()+600;
   while(id===sequence&&!hidden&&!muted&&
    (clock(cue)<.001||(ctx.currentTime===0&&performance.now()<deadline)))
    await new Promise(resolve=>requestAnimationFrame(resolve))
  }
  if(id===sequence&&!hidden&&!muted)startTake(cue,data,duration,id)
 }
 function cue(scene,index,time,auto=false,entrance=0){
  const track=scene==='focus'?String(index+1):'journey';
  if(request?.scene===scene&&request.track===track){
   request.time=time;
   return
  }
  const next={scene,track,time,auto,reveal:performance.now()+entrance},previous=request;
  clearTimeout(pending);
  sequence++;
  request=next;
  // A quick return before the pending pickup leaves the old take intact.
  if(active&&scene!=='intro'&&active.scene!=='intro'&&active.track===track&&!active.media?.paused)return;
  // A normal arrival changes the UI only. Do not seek, fade or even
  // reschedule this source when the last frame gives way to the room.
  if(scene==='room'&&previous?.scene==='intro'&&active?.track==='journey'&&
     active.position()>=arrival-.45&&!active.media?.paused){
   active.scene='room';return
  }
  if((muted||hidden)&&active?.scene==='intro'){
   retire(active,.08);active=null
  }
  begin()
 }
 function unlock(){
  if(hidden||muted)return;
  prepare();
  blocked=false;paint();
  if(!native&&ctx.state!=='running'){
   ctx.resume().then(()=>{if(!active&&!muted&&!hidden)begin()}).catch(()=>{blocked=true;paint()})
  }
  if(!native)fade(output.gain,.74,.16);
  if(!active||active.track!==request?.track||request?.scene==='intro')begin()
 }
 function toggle(e){
  e?.stopPropagation();
  if(muted||blocked){muted=false;unlock()}
  else{
   muted=true;sequence++;
   if(native){retire(active,.16);active=null}
   else if(output)fade(output.gain,0,.16)
  }
  try{localStorage.setItem(memory,muted?'1':'0')}catch{}
  paint()
 }
 function gesture(e){
  if(blocked&&!muted&&!controls.some(b=>b.contains(e.target)))unlock()
 }
 for(const button of controls)button.addEventListener('click',toggle);
 document.addEventListener('pointerdown',gesture,true);
 document.addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey||e.target.matches?.('input,textarea,[contenteditable]'))return;
  if(e.code==='KeyM'&&!e.repeat)toggle();
  else if(e.key==='Enter'||e.key===' ')gesture(e)
 },true);
 function pause(){
  if(hidden)return;
  hidden=true;sequence++;
  if(native)active?.media?.pause();
  else if(ctx?.state==='running')ctx.suspend().catch(()=>{})
 }
 function resume(){
  if(document.hidden||!hidden)return;
  hidden=false;
  if(muted||blocked)return;
  if(native&&active?.media&&request?.scene!=='intro'&&active.track===request?.track){
   active.media.play().catch(()=>{blocked=true;paint()});
   return
  }
  unlock()
 }
 document.addEventListener('visibilitychange',()=>document.hidden?pause():resume());
 if(window.name==='rainScreen'&&window.parent!==window){
  window.addEventListener('rain-screen-fade',()=>{
   if(native&&active?.media)fileFade(active.media,0,.58);
   else if(output)fade(output.gain,0,.58)
  });
 }
 addEventListener('pagehide',pause);
 addEventListener('pageshow',resume);
 // Correct a real stall or seek, never hunt back and forth over small drift.
 let offSince=0;
 setInterval(()=>{
  if(hidden||blocked||muted||!request?.time||!active||active.track!==request.track)return;
  let delta=clock(request)-active.position();
  if(Math.abs(delta)<.24){offSince=0;return}
  const now=performance.now();
  if(!offSince)offSince=now;
  else if(now-offSince>350){offSince=0;begin(true)}
 },160);
 // Decode while the gallery loads. Canvas entrances can give the opening
 // note a short head start during setup, with no wait for audio permission.
 const params=new URLSearchParams(location.search);
 if(!native&&!muted&&!hidden&&!location.hash&&!params.has('scent')&&
    params.get('intro')!=='0'&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
  prepare();
  if(!native)buffer('journey').catch(()=>buffers.delete('journey'))
 }
 function prepareIntro(){
  if(muted||blocked||hidden||native||ctx?.state!=='running')return;
  return Promise.race([
   buffer('journey').then(()=>{},()=>{}),
   new Promise(resolve=>setTimeout(resolve,900))
  ])
 }
 paint();
 function position(index){
  if(muted||blocked||hidden||active?.track!==String(index+1)||active.pickup==null)return null;
  if(active.media ? active.media.paused||active.media.readyState<2 : ctx.state!=='running')return null;
  return active.position()-active.pickup
 }
 return {
  prepareIntro,intro:read=>cue('intro',null,read),room:()=>cue('room'),focus:index=>cue('focus',index),
  tourFocus:(index,entrance)=>cue('focus',index,null,true,entrance),tourRoom:()=>cue('room',null,null,true),
  position
 }
};
