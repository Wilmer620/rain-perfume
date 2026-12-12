(() => {
  const stage = document.querySelector('.atelier');
  const holder = stage.querySelector('.exhibit-bottle');
  const canvas = document.createElement('canvas');
  canvas.className = 'botanical-growth';
  canvas.setAttribute('aria-hidden', 'true');
  holder.prepend(canvas);
  const context = canvas.getContext('2d');
  const controls = document.createElement('div');
  controls.className = 'growth-controls';
  controls.innerHTML = '<button type="button" class="growth-play">暂停生长</button>';
  holder.append(controls);
  const play = controls.querySelector('.growth-play');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const duration = 7800;
  let progress = reduced.matches ? 1 : 0;
  let running = !reduced.matches;
  let visible = false;
  let frame = 0;
  let previousTime = 0;
  let size = {width: 1, height: 1};

  let wind=0, target=0, velocity=0, lastWind=0;
  const moving=()=>!reduced.matches && (Math.abs(target-wind)>.035 || Math.abs(velocity)>.09);
  function breeze(x){
    target=x;
    if(!frame&&moving())schedule();
  }
  holder.addEventListener('pointermove',e=>{
    if(reduced.matches || (!running&&progress<1) || e.target.closest('.growth-controls'))return;
    const box=holder.getBoundingClientRect();
    breeze(((e.clientX-box.left)/box.width-.5)*17);
  });
  holder.addEventListener('pointerleave',()=>breeze(0));
  function render() {
    context.clearRect(0,0,size.width,size.height);
    context.save();
    context.scale(size.width/700,size.height/700);
    const type=stage.dataset.exhibit || 'grass-rain';
    window.RainBotany.draw(context,type,progress,wind);
    context.restore();
    const percent=Math.round(progress*100);
    if(stage.dataset.growth===String(percent)&&play.dataset.running===String(running))return;
    if(play.dataset.running!==String(running))play.dataset.running=String(running);
    const mode=running?'growing':progress===1?'mature':'paused';
    if(stage.dataset.botany!==mode)stage.dataset.botany=mode;
    play.textContent=running?'暂停生长':progress===1?'重新生长 ↺':'继续生长';
    stage.dataset.growth=String(percent);
  }

  function stop() {
    cancelAnimationFrame(frame);
    frame=0;
    previousTime=0;
  }
  function tick(time) {
    frame=0;
    if(!visible||document.hidden)return;
    const dt=Math.min(.05,(time-lastWind)/1000);
    lastWind=time;
    velocity+=(target-wind)*75*dt;
    velocity*=Math.exp(-11*dt);
    wind+=velocity*dt;
    if(running&&previousTime)progress=Math.min(1,progress+Math.min(80,time-previousTime)/duration);
    previousTime=time;
    if(progress===1)running=false;
    render();
    if(running||moving())frame=requestAnimationFrame(tick);
  }
  function schedule(){
    stop();
    lastWind=performance.now();
    if((running||moving())&&visible&&!document.hidden)frame=requestAnimationFrame(tick);
  }
  function restart() {
    progress=0;
    running=true;
    render();
    schedule();
  }
  play.addEventListener('click',()=>{
    if(progress===1){restart();return;}
    running=!running;
    render();
    schedule();
  });
  stage.addEventListener('scentchange',()=>{
    wind=target=velocity=0;
    progress=reduced.matches?1:0;
    if(!reduced.matches){
      const items=stage.querySelectorAll('#exhibitBottle,.exhibit-copy>*,#exhibitNotes dd');
      items.forEach((el,i)=>{
        el.getAnimations().filter(a=>a.id==='scent').forEach(a=>a.cancel());
        el.animate([{translate:'0 12px',opacity:.12},{translate:'0 0',opacity:1}],
          {id:'scent',duration:470,delay:i*26,fill:'backwards',easing:'cubic-bezier(.18,.76,.23,1)'});
      });
    }
    running=!reduced.matches;
    render();
    schedule();
  });
  new ResizeObserver(()=>{
    const bounds=holder.getBoundingClientRect();
    size={width:bounds.width,height:Math.max(1,bounds.height-52)};
    const scale=Math.min(2,Math.max(1.5,devicePixelRatio));
    canvas.width=Math.round(size.width*scale);
    canvas.height=Math.round(size.height*scale);
    canvas.style.height=size.height+'px';
    context.setTransform(scale,0,0,scale,0,0);
    render();
  }).observe(holder);
  new IntersectionObserver(entries=>{
    visible=entries[0].isIntersecting;
    stage.querySelector('.atelier-scene').style.animationPlayState=visible?'running':'paused';
    schedule();
  },{threshold:.25}).observe(holder);
  document.addEventListener('visibilitychange',schedule);
  reduced.addEventListener('change',()=>{
    stop();
    running=false;
    wind=target=velocity=0;
    progress=1;
    render();
  });
  render();
})();

