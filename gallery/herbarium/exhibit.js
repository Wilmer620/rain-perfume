const exhibits=[{"id": "grass-rain", "cn": "草雨", "en": "Rain on Grass", "line": "雨点碰弯草尖，青绿的汁液沾上脚踝。", "tag": "绿叶调", "notes": ["青柠 · 雨水", "青草 · 紫罗兰叶", "白麝香 · 湿土"], "bottle": {"w": 1, "h": 1, "x": -0.5, "y": -0.5}, "image": "fragrance-finder/assets/bottle-grass-rain-edition.png", "detail": "perfume/grass-rain.html", "group": 6, "position": 0, "collector": false}, {"id": "woodrise", "cn": "木生", "en": "Woodrise", "line": "手掌贴上树皮，先触到凉意，再闻到木心的暖。", "tag": "木质调", "notes": ["杜松 · 柏叶", "雪松 · 榛木", "香根草 · 苔藓"], "bottle": {"w": 1, "h": 1, "x": -0.5, "y": -0.5}, "image": "fragrance-finder/assets/bottle-woodrise-edition.png", "detail": "perfume/woodrise.html", "group": 6, "position": 1, "collector": false}, {"id": "herbarium", "cn": "草木间", "en": "Between Leaf and Wood", "line": "拨开齐膝的草，林间的光恰好落在一截旧木上。", "tag": "绿意木质调", "notes": ["露水 · 苦橙叶", "鼠尾草 · 柏木", "橡苔 · 檀香"], "bottle": {"w": 1, "h": 1, "x": -0.5, "y": -0.5}, "image": "fragrance-finder/assets/bottle-herbarium-edition.png", "detail": "perfume/herbarium.html", "group": 6, "position": 2, "collector": true}];

(() => {
 const root=document.querySelector('.atelier');
 const buttons=[...document.querySelectorAll('[data-exhibit]')];
 let active=exhibits[0];
 const notes=document.getElementById('exhibitNotes');
 function show(item){
  active=item;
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
 document.getElementById('exhibitRead').addEventListener('click',()=>document.getElementById(active.id).showModal());
 show(active);
})();
