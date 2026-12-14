(() => {
 const player=document.querySelector('[data-journal-audio]');
 if(!player||player.dataset.ready)return;
 player.dataset.ready='true';
 const audio=player.querySelector('audio'),button=player.querySelector('button'),label=button.querySelector('span');
 const key='rain-journal-muted';let muted=false,attempt=0,state='waiting';
 try{muted=localStorage.getItem(key)==='true'}catch{}
 let fadeFrame=0;
 audio.volume=0;
 function fadeTo(target,done){
  cancelAnimationFrame(fadeFrame);const from=audio.volume,begin=performance.now();
  function tick(now){const t=Math.min(1,(now-begin)/450);audio.volume=from+(target-from)*t;
   if(t<1)fadeFrame=requestAnimationFrame(tick);else if(done)done();
  }fadeFrame=requestAnimationFrame(tick);
 }
 function update(next){state=next;player.dataset.state=next;label.textContent=next==='playing'?'静音':next==='error'?'重试旋律':'播放旋律';button.setAttribute('aria-pressed',String(next==='playing'));button.setAttribute('aria-label',(next==='playing'?'静音':'播放')+'本刊旋律：'+player.dataset.title)}
 function remember(){try{localStorage.setItem(key,String(muted))}catch{}}
 async function start(){
  if(muted||document.hidden)return;
  const token=++attempt;
  try{await audio.play();if(muted||document.hidden){audio.pause();return}if(token===attempt){fadeTo(.26);update('playing')}}
  catch(error){if(token===attempt)update(error.name==='NotAllowedError'?'waiting':'error')}
 }
 button.addEventListener('click',()=>{
  if(state==='playing'){muted=true;attempt++;fadeTo(0,()=>{if(muted)audio.pause()});remember();update('muted')}
  else{muted=false;remember();start()}
 });
 function unlock(event){if(!muted&&(state==='waiting'||state==='error')&&!button.contains(event.target))start()}
 document.addEventListener('pointerdown',unlock,{capture:true});
 document.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' ')unlock(event)},{capture:true});
 audio.addEventListener('playing',()=>{if(!muted&&!document.hidden)update('playing')});
 audio.addEventListener('error',()=>update('error'));
 document.addEventListener('visibilitychange',()=>{if(document.hidden){attempt++;cancelAnimationFrame(fadeFrame);audio.volume=0;audio.pause()}else if(!muted)start()});
 window.addEventListener('pagehide',()=>{attempt++;audio.pause()});
 window.addEventListener('pageshow',()=>{if(!muted)start()});
 window.addEventListener('storage',event=>{if(event.key===key){muted=event.newValue==='true';if(muted){attempt++;audio.pause();update('muted')}else start()}});
 update(muted?'muted':'waiting');if(!muted)start();
})();
