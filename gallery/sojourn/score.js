// Excerpts from Maurice Ravel, Boléro. Recording by Omega13a (CC BY 4.0).
// Source, edits and license: assets/music/credits.html
function sojournScore(){
 'use strict';

 const controls=['#journey','#room header','#detail .dialog-bar'].map(selector=>{
  const button=document.createElement('button');
  button.type='button';button.className='listen';
  button.innerHTML='<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 9h4l5-4v14l-5-4H3Z"/><path class="waves" d="M15.5 8.5a5 5 0 0 1 0 7M18.6 5.4a9.4 9.4 0 0 1 0 13.2"/><path class="silent" d="m16.4 9.5 5 5m0-5-5 5"/></svg>';
  document.querySelector(selector).append(button);return button
 });
 const base=new URL('assets/music/',document.baseURI);
 const score=window.rainContinuousScore('sojourn',base,controls);
 window.RainGalleryMusic=score;
 function cue(name,video=null,readTime=null){
  const clock=readTime||(video?()=>video.currentTime:null);
  if(name==='overture')score.intro(clock);
  else if(name==='water')score.room();
  else score.focus(Number(name)-1,clock)
 }
 return {cue}
}
