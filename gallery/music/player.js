// Edited recordings, source files and attribution are listed in credits.html.
(()=>{
 'use strict';
 const script=document.currentScript;
 const hall=script.dataset.hall;
 const base=new URL(hall+'/',script.src);
 const credits=document.createElement('link');
 credits.rel='author';
 credits.href=new URL('../credits.html#'+hall,base).href;
 credits.title='配乐与录音署名';
 document.head.append(credits);
 const pieces={
  herbarium:'德彪西《月光》',after:'格里格《晨景》',world:'圣桑《水族馆》',
  cosmos:'霍尔斯特《金星》',seasons:'维瓦尔第《四季》',feast:'柴可夫斯基《花之圆舞曲》'
 };
 const button=document.createElement('button');
 button.id='rainGallerySound';
 button.type='button';
 button.setAttribute('aria-keyshortcuts','M');
 button.innerHTML='<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 9h4l5-4v14l-5-4H3Z"/><path class="waves" d="M15.5 8.5a5 5 0 0 1 0 7M18.6 5.4a9.4 9.4 0 0 1 0 13.2"/><path class="silent" d="m16.4 9.5 5 5m0-5-5 5"/></svg>';
 const style=document.createElement('style');
 style.textContent=`
 button:where(#rainGallerySound){
  position:fixed;z-index:9999;left:max(20px,env(safe-area-inset-left));bottom:max(20px,env(safe-area-inset-bottom));
  display:grid;place-items:center;pointer-events:auto;cursor:pointer;
  box-sizing:border-box;width:44px;height:44px;padding:0;margin:0;
  color:#fff3d7;border:1px solid rgba(255,239,203,.32);border-radius:50%;
  background:rgba(15,24,34,.52);backdrop-filter:blur(9px);
 }
 #rainGallerySound:hover{background:rgba(15,24,34,.76)}
 #rainGallerySound:focus-visible{outline:2px solid currentColor;outline-offset:3px}
 #rainGallerySound svg{pointer-events:none}
 #rainGallerySound[aria-pressed=true] .silent,#rainGallerySound[aria-pressed=false] .waves{display:none}`;
 document.head.append(style);
 function mount(){
  const home=document.querySelector('dialog[open]')||document.body;
  if(button.parentNode!==home)home.append(button)
 }
 function ready(){
  mount();
  if(document.querySelector('dialog'))new MutationObserver(mount).observe(document.body,{attributes:true,subtree:true,attributeFilter:['open']})
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',ready,{once:true});else ready();

 window.RainGalleryMusic=window.rainContinuousScore(hall,base,[button]);
})();
