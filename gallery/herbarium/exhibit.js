const exhibits=[{"id": "grass-rain", "cn": "草雨", "en": "Rain on Grass", "line": "细雨没过草尖，青意漫至远坡。", "tag": "绿叶调", "notes": ["青柠 · 雨水", "青草 · 紫罗兰叶", "白麝香 · 湿土"], "bottle": {"w": 1, "h": 1, "x": -0.5, "y": -0.5}, "image": "fragrance-finder/assets/bottle-grass-rain-edition.png", "detail": "perfume/grass-rain.html", "group": 6, "position": 0, "collector": false}, {"id": "woodrise", "cn": "木生", "en": "Woodrise", "line": "雨入深林，木纹渐显。", "tag": "木质调", "notes": ["杜松 · 柏叶", "雪松 · 榛木", "香根草 · 苔藓"], "bottle": {"w": 1, "h": 1, "x": -0.5, "y": -0.5}, "image": "fragrance-finder/assets/bottle-woodrise-edition.png", "detail": "perfume/woodrise.html", "group": 6, "position": 1, "collector": false}, {"id": "herbarium", "cn": "草木间", "en": "Between Leaf and Wood", "line": "林间雨细，草木相接处有微光。", "tag": "绿意木质调", "notes": ["露水 · 苦橙叶", "鼠尾草 · 柏木", "橡苔 · 檀香"], "bottle": {"w": 1, "h": 1, "x": -0.5, "y": -0.5}, "image": "fragrance-finder/assets/bottle-herbarium-edition.png", "detail": "perfume/herbarium.html", "group": 6, "position": 2, "collector": true}];

(() => {
 const root=document.querySelector('.atelier');
 const buttons=[...document.querySelectorAll('[data-exhibit]')];
 const copy=root.querySelector('.exhibit-copy');
 const linked=exhibits.find(item=>item.id===location.hash.slice(1));
 let active=linked||exhibits[0];
 const tour=window.RainTour({
  order:exhibits.map((_,i)=>i),
  target:i=>buttons[i],anchor:'small',
  open(i){show(exhibits[i],false,true);return 570},
  close(){root.setAttribute('data-receding','');return 740}
 });
 function hold(){
  root.removeAttribute('data-receding');
  copy.setAttribute('aria-live','polite');
  tour.manual(exhibits.indexOf(active));
 }
 root.addEventListener('hallintro',()=>{
  root.removeAttribute('data-receding');
  tour.intro();
 });
 root.addEventListener('hallready',()=>tour.room(exhibits.indexOf(active)));
 const notes=document.getElementById('exhibitNotes');
 function show(item,selected=true,automatic=false){
  active=item;
  root.removeAttribute('data-receding');
  copy.setAttribute('aria-live',automatic?'off':'polite');
  if(selected)tour.manual(exhibits.indexOf(item));
  if(selected)window.RainGalleryMusic?.focus(exhibits.indexOf(item));
  document.getElementById('exhibitBottle').src='../../'+item.image;
  document.getElementById('exhibitBottle').alt=item.cn+'香水瓶';
  document.getElementById('exhibitKind').textContent=(item.collector?'典藏款':'普通款')+' · '+item.tag;
  document.getElementById('exhibitName').textContent=item.cn;
  document.getElementById('exhibitEnglish').textContent=item.en;
  document.getElementById('exhibitLine').textContent=item.line;
  document.getElementById('exhibitLink').href='../../'+item.detail;
  root.style.setProperty('--exhibit-scene','url('+item.id+'-scene.webp)');
  root.dataset.exhibit=item.id;
  notes.replaceChildren();
  item.notes.forEach((text,i)=>{
   const title=document.createElement('dt'),value=document.createElement('dd');
   const button=document.createElement('button');button.type='button';button.dataset.note=String(i);button.setAttribute('aria-expanded','false');button.textContent=['前调','中调','尾调'][i];title.append(button);value.textContent=text;notes.append(title,value);
  });
  buttons.forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.exhibit===item.id)));
  root.dispatchEvent(new CustomEvent('scentchange'));
 }
 buttons.forEach((button,i)=>{
  button.addEventListener('click',()=>show(exhibits[i]));
  button.addEventListener('keydown',event=>{
   if(!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;
   event.preventDefault();
   const next=event.key==='Home'?0:event.key==='End'?buttons.length-1:(i+(event.key==='ArrowRight'?1:-1)+buttons.length)%buttons.length;
   buttons[next].focus();show(exhibits[next]);
  });
 });
 document.getElementById('exhibitRead').addEventListener('click',()=>{
  window.RainGalleryMusic?.focus(exhibits.indexOf(active));
  document.getElementById(active.id).showModal();
 });
 // A note study or an open journal belongs to the reader.
 copy.addEventListener('click',hold,true);
 notes.addEventListener('focusin',hold);
 show(active,false);
 if(linked)hold();
 else if(root.dataset.phase==='idle')tour.room(exhibits.indexOf(active));
})();
