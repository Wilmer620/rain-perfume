const photos=JSON.parse(document.getElementById('photo-data').textContent);
const dialog=document.querySelector('.photo-dialog'),large=document.getElementById('photo-large');
let index=0,trigger;
function showPhoto(next){index=(next+photos.length)%photos.length;const p=photos[index];large.src=p.photo;large.alt=p.cn+'香水场景图';document.getElementById('photo-name').textContent=p.cn+' / '+p.en;document.getElementById('photo-count').textContent=String(index+1).padStart(2,'0')+' / '+String(photos.length).padStart(2,'0');document.getElementById('photo-caption').textContent=p.storyTitle;dialog.dataset.photo=p.id}
document.querySelectorAll('[data-photo]').forEach(button=>button.addEventListener('click',()=>{trigger=button;showPhoto(photos.findIndex(p=>p.id===button.dataset.photo));dialog.showModal();document.body.classList.add('photo-open')}));
dialog.querySelector('[data-close]').addEventListener('click',()=>dialog.close());
dialog.querySelector('[data-prev]').addEventListener('click',()=>showPhoto(index-1));
dialog.querySelector('[data-next]').addEventListener('click',()=>showPhoto(index+1));
dialog.addEventListener('keydown',event=>{if(event.key==='ArrowLeft'){event.preventDefault();showPhoto(index-1)}if(event.key==='ArrowRight'){event.preventDefault();showPhoto(index+1)}});
dialog.addEventListener('click',event=>{if(event.target===dialog){const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dialog.close()}});
dialog.addEventListener('close',()=>{document.body.classList.remove('photo-open');trigger?.focus({preventScroll:true})});
