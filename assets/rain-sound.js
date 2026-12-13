/* Short, pitched glass/wood gestures. Sound begins only after an intentional interaction. */
(() => {
 'use strict';
 const body=document.body;if(!body.dataset.rainPage||body.dataset.rainPage==='gallery')return;
 let muted=false,context=null,output=null,last=-Infinity;
 try{muted=localStorage.getItem('rain-sound-muted')==='true'}catch{}
 const journal=document.querySelector('[data-journal-audio]');
 const isHome=!!document.getElementById('musicBtn');
 const patterns={tap:[[587.33,0,.085,.11]],nav:[[440,0,.12,.1],[659.25,.04,.13,.045]],open:[[293.66,0,.18,.12],[587.33,.035,.2,.045]],close:[[440,0,.09,.09],[293.66,.035,.12,.05]],confirm:[[440,0,.15,.09],[587.33,.05,.18,.06],[880,.1,.2,.025]]};
 function enabled(){
  if(document.hidden)return false;
  if(isHome)return window.RainAudio?.enabled!==false;
  if(journal)return journal.dataset.state==='playing';
  if(muted)return false;
  return true;
 }
 let toggle;
 if(!isHome&&!journal&&body.dataset.rainPage==='perfume'){
  toggle=document.createElement('button');toggle.type='button';
  const bar=document.createElement('div');
  bar.className='rain-tools';
  bar.append(toggle);
  body.append(bar);
  const sync=()=>{toggle.textContent=muted?'音效 · 关':'音效 · 开';toggle.setAttribute('aria-pressed',String(!muted));toggle.setAttribute('aria-label',muted?'开启交互音效':'关闭交互音效')};
  sync();toggle.addEventListener('click',()=>{muted=!muted;try{localStorage.setItem('rain-sound-muted',String(muted))}catch{};if(muted&&context)context.suspend().catch(()=>{});sync()});
  addEventListener('storage',e=>{if(e.key==='rain-sound-muted'){muted=e.newValue==='true';sync()}});
 }
 function emit(kind){
  if(!enabled())return;
  let ctx,bus;
  if(isHome){const host=window.RainAudio;if(!host)return;host.ensure();ctx=host.context;bus=host.output}
  else{
   // Finder already has its own audio controls. Avoid a second sound source there.
   if(body.dataset.rainPage==='finder')return;
   if(!context){try{context=new(window.AudioContext||window.webkitAudioContext)();output=context.createGain();output.gain.value=.17;output.connect(context.destination)}catch{return}}
   ctx=context;bus=output;
  }
  if(!ctx||!bus)return;
  const play=()=>{
   if(!enabled()||ctx.state!=='running')return;
   const now=ctx.currentTime;if(now-last<.16)return;last=now;
   for(const [pitch,delay,duration,volume] of patterns[kind]){
    const at=now+delay,osc=ctx.createOscillator(),gain=ctx.createGain(),filter=ctx.createBiquadFilter();
    osc.type='triangle';osc.frequency.setValueAtTime(pitch,at);
    filter.type='lowpass';filter.frequency.setValueAtTime(1800,at);filter.Q.value=.45;
    gain.gain.setValueAtTime(0,at);gain.gain.linearRampToValueAtTime(volume,at+.008);gain.gain.exponentialRampToValueAtTime(.0001,at+duration);gain.gain.linearRampToValueAtTime(0,at+duration+.016);
    osc.connect(filter);filter.connect(gain);gain.connect(bus);osc.onended=()=>{osc.disconnect();filter.disconnect();gain.disconnect()};osc.start(at);osc.stop(at+duration+.02);
   }
  };
  if(ctx.state==='running')play();else ctx.resume().then(play).catch(()=>{});
 }
 document.addEventListener('click',event=>{
  if(!event.isTrusted||!(event.target instanceof Element)||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
  const el=event.target.closest('a[href],button,summary,[role=button],[role=tab],.diary-date,.blend-cat-card');
  if(!el||el.closest('.rain-tools,#musicBtn,[data-journal-audio],.sound-toggle')||el.matches(':disabled,[aria-disabled=true]'))return;
  let kind='tap';
  if(el.matches('.confirm,.blend-submit'))kind='confirm';
  else if(el.matches('[aria-expanded=true],.cancel,[class*=close]'))kind='close';
  else if(el.matches('summary,.diary-date,.blend-cat-card,[aria-expanded=false],a[href*="perfume/"],a[href*="rain-season/"]'))kind='open';
  else if(el.matches('a[href],.rt-suite,.rt-mini,.rt-step'))kind='nav';
  emit(kind);
 },true);
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&context)context.suspend().catch(()=>{})});
})();
