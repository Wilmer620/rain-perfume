// A passing current lifts neighbouring panels. Pointer movement tilts the glass independently.
(()=>{
  const deck=document.querySelector('.gallery-cards');
  const cards=[...deck.querySelectorAll('.gallery-card')].map((el,i)=>({
    el,i,angle:0,lift:0,v:0,pitch:0,x:0,y:0
  }));
  const motion=matchMedia('(min-width:1025px) and (prefers-reduced-motion:no-preference)');
  let chosen=-1,frame=0,last=0,time=0;
  function tick(now){
    const dt=Math.min(.048,(now-last)/1000);last=now;time+=dt;
    for(const c of cards){
      const {el,i}=c;
      const active=chosen===i;
      const wave=Math.sin(time*.83-i*.92)+.39*Math.sin(time*1.28+i*1.4);
      const target=active?-13:wave*5+(chosen>=0&&Math.abs(i-chosen)===1?3:0);
      c.v+=(target-c.lift)*113*dt;c.v*=Math.exp(-14*dt);c.lift+=c.v*dt;
      const k=1-Math.exp(-dt*9);
      c.angle+=((active?c.x*10:0)-c.angle)*k;
      c.pitch+=((active?-c.y*7:0)-c.pitch)*k;
      el.style.transform='perspective(1150px) translateY(calc(var(--offset) + '+c.lift.toFixed(2)+'px)) rotateY('+c.angle.toFixed(2)+'deg) rotateX('+c.pitch.toFixed(2)+'deg) scale(var(--scale))';
    }
    frame=requestAnimationFrame(tick);
  }
  function sync(){
    cancelAnimationFrame(frame);
    deck.classList.toggle('current',motion.matches);
    if(!motion.matches)cards.forEach(({el})=>el.style.removeProperty('transform'));
    if(!document.hidden&&motion.matches){last=performance.now();frame=requestAnimationFrame(tick);}
  }
  for(const c of cards){
    c.el.addEventListener('pointermove',e=>{
      if(!motion.matches)return;
      const box=c.el.getBoundingClientRect();
      chosen=c.i;c.x=(e.clientX-box.left)/box.width-.5;c.y=(e.clientY-box.top)/box.height-.5;
      c.el.style.setProperty('--glass-x',(c.x+.5)*100+'%');
      c.el.style.setProperty('--glass-y',(c.y+.5)*100+'%');
    });
    c.el.addEventListener('focus',()=>chosen=c.i);
    for(const event of ['pointerleave','blur'])c.el.addEventListener(event,()=>{if(chosen===c.i)chosen=-1});
  }
  motion.addEventListener('change',sync);document.addEventListener('visibilitychange',sync);sync();
})();