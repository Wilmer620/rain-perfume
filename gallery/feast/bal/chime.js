// Waltz in D minor, cued from the same clock as the rain.
function nightScore(){
  let context,out,rain,orchestra,active=false,voice;
  function mix(on){
    if(!context)return;
    out.gain.setTargetAtTime(on?.48:0,context.currentTime,.065);
  }
  function tone(f,start,length,v,target,kind='sine',rise=.018){
    const o=context.createOscillator(),g=context.createGain();
    o.type=kind;o.frequency.value=f;o.connect(g);g.connect(target);
    g.gain.setValueAtTime(0,start);g.gain.linearRampToValueAtTime(v,start+rise);
    g.gain.exponentialRampToValueAtTime(.00005,start+length);
    o.start(start);o.stop(start+length+.01);
  }
  function bell(start,f=146){
    [1,2.02,3.04,4.25,5.43,6.84].forEach((n,j)=>tone(n*f,start,4.5-j*.52,.23/(j+1),voice,'sine',.007))
  }
  function stop(){
    if(!context)return;
    if(voice)voice.disconnect();
    voice=context.createGain();voice.connect(out);
  }
  function schedule(t){
    stop();
    if(!active||t>=24)return;
    const start=context.currentTime+.02-t;
    orchestra=context.createGain();orchestra.connect(voice);
    const hz=n=>440*2**((n-69)/12);
    const chords=[[50,57,62,65],[45,57,61,64],[50,57,62,65],[53,57,60,65],[43,55,58,62],[45,55,61,64],[50,53,57,62],[45,55,61,64]];
    const melody=[69,74,77,76,73,69,65,69,74,72,69,65,67,70,74,76,79,76,77,74,69,73,76,81];
    for(let i=0;i<33;i++){
      const offset=.20+i*.4;
      if(offset<t)continue;
      const chord=chords[Math.floor(i/3)%8],at=start+offset;
      for(const n of (i%3?chord.slice(1):[chord[0]]))tone(hz(n),at,.66,i%3?.039:.115,orchestra,'triangle');
      for(const drift of [.999,1.002])tone(hz(melody[i%24])*drift,at,(i%3?.49:.85),.064,orchestra,'triangle',.071);
      if(i%3===1)tone(hz(melody[i%24])*2,at,.72,.023,orchestra);
    }
    for(const [offset,f] of [[11.1,1140],[11.12,1620],[11.15,1480]]){
      if(offset>=t)tone(f,start+offset,.62,.058,orchestra);
    }
    if(t<13.10){
      orchestra.gain.setValueAtTime(.85,start+13.09);
      orchestra.gain.linearRampToValueAtTime(0,start+13.11);
      bell(start+13.10);
    }
    // Each pair of jewelled tips catches one soft harmonic as the fan opens.
    for(const [at,f] of [[16.38,523],[16.8,784],[17.14,1046],[17.52,1174],[17.89,1568]]){
      if(t<at)tone(f,start+at,1.38,.029,voice,'sine',.06)
    }
    [13.85,14.52,21.87].forEach((at,j)=>{if(at>=t)tone(868+j*65,start+at,.18,.025,voice)});
  }
  function toggle(t){
    if(!context){
      context=new AudioContext();
      out=context.createGain();out.gain.value=0;out.connect(context.destination);
      const buf=context.createBuffer(1,context.sampleRate*4,context.sampleRate);
      const a=buf.getChannelData(0);let p=0;
      for(let i=0;i<a.length;i++){p=.936*p+.064*(2*Math.random()-1);a[i]=p*.33}
      rain=context.createBufferSource();rain.buffer=buf;rain.loop=true;rain.connect(out);rain.start();
    }
    active=!active;context.resume();mix(active);schedule(t);return active;
  }
  function tick(i){
    if(!active)return;
    const at=context.currentTime;const f=[392,293.66,440,587.33,349.23,329.63,220][i];
    tone(f,at,1.36,.14,out);tone(2.01*f,at+.11,.82,.047,out);
  }
  return {toggle,tick,schedule,stop,pause:()=>context?.suspend(),resume:()=>{if(active)context.resume()}};
}

