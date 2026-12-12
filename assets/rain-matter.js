/* Photographic ingredient studies. Images stay in their original files.
   Each triptych runs from opening to dry-down, left to right. */
(() => {
  'use strict';
  const catalog=window.RainIngredients;
  if(!catalog)return;
  const base=new URL('../perfume/',document.currentScript.src);
  const room=document.currentScript.dataset.field;
  const quiet=matchMedia('(prefers-reduced-motion: reduce)');
  const stages=['前调','中调','尾调'];
  const images=new Map();
  const atlas=[
    '佛手柑 粉红胡椒 黑胡椒 梨 薄荷 杜松 小豆蔻 橙花 玫瑰 茉莉 鸢尾 红茶',
    '雪松 檀木 香根草 广藿香 乳香 没药 香草 皮革 矿物调 金色木 白茶 蕨类',
    '黄瓜 木兰花 焚香 莲花 竹叶 桂花 藏红花 柠檬 黑加仑 当归 苔藓 白牡丹',
    '紫罗兰叶 麂皮 浮木 琥珀 含羞草 胡萝卜籽 榄香 安息香 纸莎草 沉香 琥珀种子 白麝香'
  ];
  atlas.forEach((names,i)=>names.split(' ').forEach((name,k)=>{
    images.set(name,{
      src:new URL('assets/notes-atlas-'+String.fromCharCode(97+i)+'.webp',base).href,
      x:100*(k%4)/3,y:50*Math.floor(k/4)
    });
  }));
  for(const [name,reference] of Object.entries({檀香:'檀木',五月玫瑰:'玫瑰',土耳其玫瑰:'玫瑰',
    大马士革玫瑰:'玫瑰',雪松木:'雪松',柠檬皮:'柠檬',番红花:'藏红花',香草原精:'香草'})){
    if(reference)images.set(name,images.get(reference));
  }
  const url=id=>new URL(catalog[id].image,base).href;
  // Coordinates in a single third of the source still life, in percent.
  // Notes without a visible subject retain the whole accord.
  const studies={
    烟草:['tonight',1,79,41,2.25],黑巧克力:['tonight',1,77,71,2.55],蜂蜜:['wait',1,49,76,2.85],
    苏合香:['adorn',2,63,62,2.45],劳丹脂:['conflicts',1,71,55,2.4],桦木焦油:['conflicts',2,77,61,2.2],
    冷杉香脂:['last-word',1,81,49,2.4],白松香:['adorn',0,66,61,2.65],白琥珀:['drift',2,68,68,2.15],
    冷琥珀:['face',2,38,56,2.3],龙涎香:['rising-sunset',2,32,64,2.35],
    紫罗兰:['figment',1,53,62],牡丹:['flirt',1,66,53],苦橙叶:['herbarium',0,49,52],
    柑橘:['bliss',0,34,48],水蜜桃皮:['bliss',1,77,62],果仁糖:['bliss',2,66,72],
    丁香:['conflicts',1,33,69],棉花花:['drift',1,29,47],银冷杉:['fall',0,77,48],
    灰烬:['gone',1,50,65],柏树:['last-word',0,47,46],紫藤:['summer',1,97,52],
    荔枝:['our-melody',0,76,58],孜然:['prejudice',0,81,63],绿叶:['respiration',0,25,42],
    铃兰:['spring',1,35,52],露水:['herbarium',0,51,57],海盐:['rising-sunset',0,29,67],
    鼠尾草:['herbarium',1,33,42],橡苔:['herbarium',2,35,45],肉桂:['shatter',0,32,48],
    大黄:['shatter',0,52,38],落叶:['shatter',1,81,56],绿茶:['stay',0,25,62],
    睡莲:['stay',1,81,67],大米:['stay',2,73,76],香槟调:['tonight',0,19,46],
    柑橘皮:['pause',0,65,48],愈创木:['tonight',2,38,61],青柠:['grass-rain',0,55,50],
    雨水:['grass-rain',0,37,58],青草:['grass-rain',1,28,44],湿土:['grass-rain',2,51,53],
    柏叶:['woodrise',0,65,38],榛木:['woodrise',1,61,49],柏木:['herbarium',1,69,58],
    泥土调:['grass-rain',2,38,66],米浆:['migration',2,86,69],金属调:['babel',0,83,57],
    水泥调:['babel',2,73,42],蚕丝:['blur',1,83,54],烟熏:['gone',1,51,34]
  };
  function specimenFor(id,stage,name){
    const tile=images.get(name);
    if(tile)return {...tile,kind:'atlas',size:'400% 300%',label:'香材图鉴'};
    const point=studies[name];
    const [source,panel,x,y,zoom=1.8]=point||[id,stage,50,50,1];
    const clamp=v=>Math.max(0,Math.min(100,v));
    const offset=point?clamp((x*zoom-50)/(zoom-1)):0;
    return {
      kind:'crop',src:url(source),size:300*zoom+'% '+100*zoom+'%',
      x:point?(panel*100*zoom+offset*(zoom-1))/(3*zoom-1):panel*50,
      y:point?clamp((y*zoom-50)/(zoom-1)):50,label:point?'静物局部':'香调意象'
    };
  }
  function enabled(){
    if(quiet.matches||document.querySelector('.reduced#finder'))return false;
    try{return localStorage.getItem('rain-particles')!=='off'}catch{return true}
  }
  function node(tag,cls,text){
    const el=document.createElement(tag);el.className=cls;
    if(text)el.textContent=text;
    if(tag==='button')el.type='button';
    return el;
  }
  function plate(id){
    const photo=node('img','mat-image');
    photo.alt=catalog[id].cn+'的前调、中调与尾调香材静物';
    photo.src=url(id);photo.decoding='async';photo.draggable=false;
    return photo;
  }
  function study(parent,initial,options={}){
    let item,stage=-1,photo,selected;
    const root=node('section','mat-study');
    const frame=node('div','mat-frame');
    const stageNav=node('div','mat-stages');
    const caption=node('div','mat-caption');
    const names=node('div','mat-names');
    const specimen=node('div','mat-specimen');
    const badge=node('span','mat-index');
    badge.setAttribute('aria-live','polite');
    root.setAttribute('aria-label','前调、中调与尾调的香材图鉴');
    const lens=node('div','mat-window');
    frame.tabIndex=0;
    frame.setAttribute('role','button');
    frame.title='按住移动看细节，轻点切换香调';
    frame.setAttribute('aria-label','香材近观，按空格或回车放大或还原');
    lens.append(specimen);frame.append(lens,badge);root.append(frame,caption);caption.append(stageNav,names);
    parent.append(root);
    function clear(){
      frame.classList.remove('is-inspecting');
      options.change?.(item,stage,catalog[item].moods[stage]);
      specimen.classList.remove('is-viewing');specimen.setAttribute('aria-hidden','true');
      selected?.setAttribute('aria-pressed','false');selected=null;
      badge.textContent=['I','II','III'][stage]+'  /  '+catalog[item].en;
    }
    function paint(element,tile){
      element.dataset.kind=tile.kind;
      element.style.backgroundSize=tile.size;
      element.style.backgroundImage='url("'+tile.src+'")';
      element.style.backgroundPosition=tile.x+'% '+tile.y+'%';
    }
    function examine(name,button){
      if(button===selected){clear();return}
      const tile=specimenFor(item,stage,name);
      clear();selected=button;button.setAttribute('aria-pressed','true');
      options.change?.(item,stage,catalog[item].details[name],name);
      paint(specimen,tile);
      specimen.setAttribute('role','img');specimen.setAttribute('aria-label',name+'香材意象');
      specimen.removeAttribute('aria-hidden');specimen.classList.add('is-viewing');badge.textContent=name+'  /  '+tile.label;
    }
    const buttons=stages.map((title,i)=>{
      const btn=node('button','mat-stage',title);
      btn.addEventListener('click',()=>show(i));stageNav.append(btn);return btn;
    });
    function show(i){
      stage=i;clear();
      const list=catalog[item].notes[i];
      buttons.forEach((btn,j)=>btn.setAttribute('aria-pressed',String(i===j)));
      frame.style.setProperty('--panel',i);
      root.dataset.stage=i;
      names.replaceChildren();
      for(const name of list){
        const label=node('button','mat-ingredient',name);
        const sample=node('span','mat-sample');
        sample.setAttribute('aria-hidden','true');
        paint(sample,specimenFor(item,i,name));
        label.prepend(sample);
        label.title=catalog[item].details[name];
        label.setAttribute('aria-pressed','false');
        label.addEventListener('click',()=>examine(name,label));
        names.append(label);
      }

    }
    function set(id,i=0){
      if(!catalog[id])return;
      if(item!==id){
        item=id;root.dataset.scent=id;
        photo?.remove();photo=plate(id);lens.prepend(photo);
        photo.style.setProperty('--start',i);
        photo.addEventListener('load',()=>{
          if(enabled())photo.animate([{opacity:.16},{opacity:1}],{duration:430,easing:'ease-out'});
        },{once:true});
      }
      show(i);
    }
    let press;
    function aim(e){
      const b=frame.getBoundingClientRect();
      const fraction=n=>Math.max(0,Math.min(n*100,100))+'%';
      frame.style.setProperty('--mx',fraction((e.clientX-b.left)/b.width));
      frame.style.setProperty('--my',fraction((e.clientY-b.top)/b.height));
    }
    frame.addEventListener('pointerdown',e=>{
      if(!e.isPrimary||e.button!==0)return;
      press={id:e.pointerId,x:e.clientX,y:e.clientY,start:e.timeStamp};
      frame.setPointerCapture(e.pointerId);
      aim(e);
      press.timer=setTimeout(()=>frame.classList.add('is-inspecting'),170);
    });
    frame.addEventListener('pointermove',e=>{
      if(press&&e.pointerId===press.id){
        if(Math.hypot(e.clientX-press.x,e.clientY-press.y)>6){
          press.moved=true;
          frame.classList.add('is-inspecting');
        }
        aim(e);
      }else if(e.pointerType!=='touch'&&enabled())aim(e);
    },{passive:true});
    function release(e){
      if(!press||e.pointerId!==press.id)return;
      clearTimeout(press.timer);
      frame.classList.remove('is-inspecting');
      const tap=e.type==='pointerup'&&!press.moved&&e.timeStamp-press.start<220;
      press=null;
      if(tap)selected?clear():show((stage+1)%3);
    }
    for(const event of ['pointerup','pointercancel','lostpointercapture'])frame.addEventListener(event,release);
    frame.addEventListener('keydown',e=>{
      if(e.key===' '||e.key==='Enter'){
        e.preventDefault();e.stopPropagation();
        if(!e.repeat)frame.classList.toggle('is-inspecting');
      }
    });
    frame.addEventListener('blur',()=>frame.classList.remove('is-inspecting'));
    root.addEventListener('keydown',e=>{
      if(e.key==='Escape')clear();
      if(!e.target.matches('.mat-stage')||!['ArrowLeft','ArrowRight'].includes(e.key))return;
      e.preventDefault();e.stopPropagation();show((stage+(e.key==='ArrowLeft'?2:1))%3);buttons[stage].focus();
    });
    set(initial);
    return {root,set,show};
  }
  window.RainMaterials={study,catalog,url,enabled,plate};
  const page=document.body.dataset.rainPage;
  if(page==='home'||page==='perfume'||page==='finder'){
    const bar=node('div','rain-tools');
    const toggle=node('button','mat-motion');
    function sync(){
      document.documentElement.classList.toggle('mat-quiet',!enabled());
      toggle.textContent=quiet.matches?'动态 · 已减弱':enabled()?'动态 · 开':'动态 · 关';
      toggle.disabled=quiet.matches;toggle.setAttribute('aria-pressed',String(enabled()));
    }
    toggle.addEventListener('click',()=>{
      try{localStorage.setItem('rain-particles',enabled()?'off':'on')}catch{}
      sync();
    });
    quiet.addEventListener('change',sync);window.addEventListener('storage',sync);sync();
    if(self===top){bar.append(toggle);document.body.append(bar)}
  }
  if(page==='perfume'){
    const id=location.pathname.split('/').pop().replace('.html','');
    const figure=document.querySelector('.pf-materials');
    if(!catalog[id]||!figure)return;
    // The original panoramic plate remains intact. Its three regions index the close study.
    const closeup=node('section','mat-detail');figure.after(closeup);
    const text=node('div','mat-text');closeup.append(text);
    text.append(node('small','','RAIN   /   MATERIALS'),node('h3','','香材近观'));
    const body=node('p','','');text.append(body);
    const viewer=study(closeup,id,{change:(_,i,copy,name)=>{
      body.textContent=copy;
      text.querySelector('h3').textContent=name||'香材近观';
    }});
    figure.addEventListener('click',e=>{
      if(!e.target.matches('img'))return;
      const b=e.target.getBoundingClientRect();
      viewer.show(Math.min(2,Math.floor((e.clientX-b.left)*3/b.width)));
      closeup.scrollIntoView({block:'center',behavior:enabled()?'smooth':'instant'});
    });
    return;
  }
  if(!room&&page!=='finder')return;
  const collectors={sojourn:'figment',world:'adorn',feast:'tonight',cosmos:'entropy',seasons:'migration',after:'renew',herbarium:'herbarium'};
  const spectrum=['pause','our-melody','last-word','respiration','rising-sunset','past-dream','prejudice'];
  const targets={
    gallery:'.gallery-card',sojourn:'.station,.collector-station',world:'.perfume[data-index],#drop',
    feast:'.banquet-seat,.collector-host',cosmos:'.family-product,.journey-product,.collector-beacon,.family-collector',
    after:'.product-trigger',seasons:'.station[data-product]',
    herbarium:'[data-exhibit]:is(button),.plate,[data-note]',finder:'.recommendation-card,.selected-bottle'
  };
  const selector=targets[room||page];
  if(!selector)return;
  function identify(el){
    if(room==='gallery')return collectors[el.getAttribute('href').split('/')[0]];
    if(room==='world')return spectrum[el.dataset.index]||'adorn';
    if(room==='herbarium')return el.dataset.exhibit||el.querySelector('[data-open]')?.dataset.open||document.querySelector('.atelier').dataset.exhibit;
    const id=el.dataset.product||el.dataset.openProduct||el.dataset.materialId||
      el.querySelector('[data-product]')?.dataset.product||el.querySelector('[data-material-id]')?.dataset.materialId;
    return id==='sun-moon'?'sunandmoon':catalog[id]?id:collectors[room];
  }
  let owner,viewer,hideTimer,showTimer;
  const tray=node('aside','mat-tray');tray.hidden=true;
  tray.dataset.room=room||page;tray.setAttribute('aria-label','香材预览');
  const title=node('div','mat-title'),close=node('button','mat-close','×');
  close.setAttribute('aria-label','收起香材预览');tray.append(title,close);document.body.append(tray);
  function hide(){
    clearTimeout(showTimer);clearTimeout(hideTimer);tray.hidden=true;owner=null;consumed=null;
  }
  function exit(){
    clearTimeout(showTimer);clearTimeout(hideTimer);
    hideTimer=setTimeout(()=>{if(!tray.matches(':hover,:focus-within'))hide()},760);
  }
  function open(el){
    const id=identify(el);if(!catalog[id])return;
    if(!el.isConnected)return;
    owner=el;
    const box=el.getBoundingClientRect();
    const name=catalog[id];
    title.textContent=name.cn+'  /  '+name.en;
    if(!viewer){
      const copy=node('div','mat-reading');
      viewer=study(tray,id,{change:(_,i,desc)=>{copy.textContent=desc}});
      tray.append(copy);
    }
    viewer.set(id,Number(el.dataset.note||0));
    tray.hidden=false;
    const size=tray.getBoundingClientRect(),gap=18;
    // Choose the nearest clear space, with the active bottle always in view.
    const limit=(value,min,max)=>Math.max(min,Math.min(max,value));
    const {width:w,height:h}=size;
    const x=box.left+(box.width-w)/2,y=box.top+(box.height-h)/2;
    const protectedAreas=selector+',.exhibit-bottle,.exhibit-copy,.atelier-heading,.chapter-title,.family-label';
    const bounds=[...document.querySelectorAll(protectedAreas)].map(t=>t.getBoundingClientRect()).filter(b=>b.width&&b.height);
    const candidates=[[box.left-w-gap,y],[box.right+gap,y],[x,box.top-h-gap],[x,box.bottom+gap],
      [gap,y],[innerWidth-w-gap,y],[gap,70],[innerWidth-w-gap,70],[gap,innerHeight-h-gap],[innerWidth-w-gap,innerHeight-h-gap]];
    const choices=candidates.map(([u,v])=>{
      const l=limit(u,gap,innerWidth-w-gap),t=limit(v,64,innerHeight-h-gap);
      function overlap(b){
        return Math.max(0,Math.min(l+w,b.right)-Math.max(l,b.left))*
          Math.max(0,Math.min(t+h,b.bottom)-Math.max(t,b.top));
      }
      return {l,t,cost:overlap(box)*20+bounds.reduce((n,b)=>n+overlap(b),0)+Math.hypot(l-x,t-y)*12};
    });
    const best=choices.sort((a,b)=>a.cost-b.cost)[0];
    if(innerWidth<900){
      best.l=(innerWidth-w)/2;
      best.t=box.top+box.height/2>innerHeight/2?18:innerHeight-h-18;
    }
    tray.style.left=best.l+'px';
    tray.style.top=best.t+'px';
    if(enabled())tray.animate([{opacity:0,translate:'0 8px'},{opacity:1,translate:'0 0'}],{duration:310,easing:'cubic-bezier(.19,.7,.3,1)'});
  }
  function enter(e){
    const el=e.target.closest(selector);
    if(consumed||!el||(e.relatedTarget instanceof Node&&el.contains(e.relatedTarget))||e.pointerType==='touch'||innerWidth<900)return;
    clearTimeout(hideTimer);clearTimeout(showTimer);
    if(el===owner&&viewer?.root.dataset.scent===identify(el))return;
    showTimer=setTimeout(()=>{if(el.matches(':hover,:focus-within'))open(el)},e.type==='focusin'?65:220);
  }
  // A deliberate hold previews the notes. Short taps still open the exhibition.
  let touch,consumed;
  function abortHold(){
    clearTimeout(touch?.timer);
    touch=null;
  }
  document.addEventListener('pointerdown',e=>{
    abortHold();consumed=null;
    const target=e.target.closest(selector);
    if(!target||e.pointerType!=='touch'||!e.isPrimary)return;
    touch={x:e.clientX,y:e.clientY,timer:setTimeout(()=>{
      if(!target.isConnected)return;
      open(target);consumed=target;
    },470)};
  },{passive:true});
  document.addEventListener('pointermove',e=>{
    if(touch&&Math.hypot(e.clientX-touch.x,e.clientY-touch.y)>9)abortHold();
  },{passive:true});
  for(const type of ['pointerup','pointercancel'])document.addEventListener(type,abortHold);
  document.addEventListener('contextmenu',e=>{
    if((consumed||touch)&&e.target.closest(selector))e.preventDefault();
  });
  document.addEventListener('click',e=>{
    if(consumed?.contains(e.target)){
      e.stopImmediatePropagation();e.preventDefault();consumed=null;
    }
  },true);
  document.addEventListener('pointerover',enter);
  document.addEventListener('focusin',enter);
  document.addEventListener('pointerout',e=>{
    const el=e.target.closest(selector);
    if(e.pointerType!=='touch'&&el&&(!(e.relatedTarget instanceof Node)||!el.contains(e.relatedTarget)))exit();
  });
  document.addEventListener('focusout',e=>{
    if((tray.contains(e.target)||e.target.closest(selector))&&!tray.contains(e.relatedTarget))exit();
  });
  tray.addEventListener('pointerenter',()=>clearTimeout(hideTimer));
  tray.addEventListener('pointerleave',exit);
  close.addEventListener('click',hide);
  document.addEventListener('click',e=>{if(!tray.contains(e.target))hide()},true);
  document.addEventListener('keydown',e=>{
    if(tray.hidden)return;
    if(e.key==='Escape'){
      if(tray.contains(document.activeElement))owner?.focus({preventScroll:true});
      hide();
    }else if(e.key==='Tab'&&!e.shiftKey&&owner?.contains(document.activeElement)){
      e.preventDefault();
      tray.querySelector('.mat-frame').focus({preventScroll:true});
    }
  });
  window.addEventListener('resize',hide);
  window.addEventListener('scroll',hide,{passive:true});
})();

