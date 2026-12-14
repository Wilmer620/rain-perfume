/* Printed content remains readable without motion or scripting. */
(() => {
 const body=document.body,kind=body.dataset.rainPage;
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const desktop=matchMedia('(min-width:1025px)');
 const finder=body.querySelector('#finder');
 const quiet=()=>reduce.matches||finder?.classList.contains('reduced')||!window.RainMaterials?.enabled();
 // Stagger adjacent printed elements on entry. Content stays readable without JS.
 const sequence={
  journal:'.issue-title,.opening,.story-copy,.lead-copy,.inspiration-copy,.serial-copy,.collector-copy,.edition-item,.section-heading,.issue-pagination',
  home:'.sec-label,.rt-suite-nav,.rt-product-copy,.rs-cover-copy,.rs-archive-card,.journey-entry-head,.diary-card,.quiz,.rain-campaign,.rain-finder-entry',
  perfume:'.sj-detail-copy,.narr-heading,.story-part,.composition-heading,.nb,.pf-materials,.story-visual,.scent-chapters',
  finder:'.intro-text,.intro-bottom,.question-copy,.memory-form,.selected-story,.result-dots,.selected-bottle'
 };
 const played=new WeakSet();
 const observer=new IntersectionObserver(entries=>{
  let beat=0;
  for(const {target,isIntersecting} of entries){
   if(!isIntersecting)continue;
   observer.unobserve(target);
   if(quiet()||!desktop.matches)continue;
   const delay=Math.min(beat++,5)*86;
   const duration=kind==='journal'?1120:820;
   target.animate([{translate:'0 16px',opacity:.1},{offset:.66,opacity:1},{translate:'0 0',opacity:1}],
     {id:'rain-entry',duration,delay,fill:'backwards',easing:'cubic-bezier(.18,.75,.2,1)'});
  }
 },{rootMargin:'0px 0px -5% 0px'});
 function chapters(){
  if(!sequence[kind])return;
  body.querySelectorAll(sequence[kind]).forEach(el=>{
   if(!played.has(el)){observer.observe(el);played.add(el);}
  });
 }
 chapters();
 if(finder)new MutationObserver(chapters).observe(finder,{childList:true,subtree:true});
 reduce.addEventListener('change',()=>{
   if(reduce.matches)document.getAnimations().filter(a=>a.id==='rain-entry').forEach(a=>a.cancel());
 });
 // Native focus and keyboard behavior for existing accordion headings.
 document.querySelectorAll('.diary-date').forEach((el,index)=>{
  const panel=el.nextElementSibling;if(!panel)return;
  panel.id=panel.id||`rain-diary-${index}`;el.setAttribute('role','button');el.tabIndex=0;el.setAttribute('aria-controls',panel.id);
  const sync=()=>el.setAttribute('aria-expanded',String(el.closest('.diary-card').classList.contains('open')));
  sync();el.addEventListener('click',()=>queueMicrotask(sync));el.addEventListener('keydown',e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();el.click()}});
 });
})();
