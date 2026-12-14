(()=>{
 const section=document.getElementById('babelCampaign');
 if(!section)return;
 const video=section.querySelector('video');
 let loading,movieURL;
 video.muted=true;video.defaultMuted=true;video.loop=true;video.controls=false;
 const play=()=>video.play().catch(()=>{});
 function load(){
  if(loading)return loading;
  section.dataset.state='loading';
  // A local Blob also supports native looping on the preview server, which
  // serves complete files without HTTP Range responses.
  loading=(async()=>{
   try{
    const response=await fetch(video.dataset.src);
    if(!response.ok)throw Error('Film unavailable');
    movieURL=URL.createObjectURL(new Blob([await response.arrayBuffer()],{type:'video/mp4'}));
    video.src=movieURL;
   }catch{video.src=video.dataset.src;}
   await play();
  })();
  return loading;
 }
 video.addEventListener('playing',()=>{section.dataset.state='playing'});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&video.src)play()});
 if('IntersectionObserver' in window){
  const observer=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){observer.disconnect();load()}},{rootMargin:'800px 0px'});
  observer.observe(section);
 }else load();
 window.addEventListener('pagehide',e=>{if(!e.persisted&&movieURL)URL.revokeObjectURL(movieURL)});
})();
