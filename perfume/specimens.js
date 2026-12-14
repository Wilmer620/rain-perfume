/* Each watercolor shares its frame with the pencil drawing.
   bottle-study supplies the clock so every stroke also pauses out of view. */
(() => {
  const stages = ['前调','中调','尾调'];
  const aliases = {番红花:'藏红花',雪松木:'雪松',香草原精:'香草',湿土:'泥土调',檀香:'檀木'};
  const impressions = new Set('薄雾 醛香 臭氧 粉感 雨调 闪电调 烟熏 米浆 露水 香槟调 雨水 白麝香 麝香 金属调 水泥调 矿物调 冷琥珀 降龙涎香醚'.split(' '));
  function make(tag, cls, text){
    const node=document.createElement(tag);
    node.className=cls;
    if(text)node.textContent=text;
    return node;
  }

  function specimen(name, slot) {
    const [key,w,h,lines]=window.RainSpecimens[aliases[name]||name];
    const stage=make('span','pf-sample');
    stage.style.width=100*w/Math.max(w,h)+'%';
    stage.style.height=100*h/Math.max(w,h)+'%';
    const photo=make('img','pf-note-photo');
    photo.alt='';
    photo.draggable=false;
    // Reserve the silhouette of foreground paper as its contours appear,
    // so lines on a petal behind a fruit don't show through the fruit.
    const paper=make('span','pf-reserve');
    const canvas=make('canvas','pf-ink');
    canvas.setAttribute('aria-hidden','true');
    const resolution=slot===0?4:2;
    const weight=slot===0?.56:slot===3?.77:1.18;
    canvas.width=canvas.height=128*resolution;
    const ctx=canvas.getContext('2d');
    ctx.scale(resolution,resolution);
    ctx.lineCap=ctx.lineJoin='round';
    stage.append(paper,photo,canvas);
    const loaded=new Promise(resolve=>{
      photo.onload=photo.onerror=()=>resolve();
      photo.src='assets/botanicals/watercolour/'+key+'.webp';
      paper.style.maskImage='url("'+photo.src+'")';
    });
    const length=lines.reduce((total,line)=>total+line.length,0);
    let cursor=0,drawn=0,offset=0;
    function draw(progress,reveal){
      // Stagger the contours, then fill in the veins and folds.
      const phase=Math.min(1,Math.max(0,(progress-.44*slot/8)*2.02));
      const fade=reveal*reveal*(3-2*reveal);
      if(phase>0 && (drawn<length || reveal>0)){
        paper.style.opacity=Math.min(1,phase*3)*(1-fade);
      }
      const target=Math.ceil(phase*length/2)*2;
      while(drawn<target && cursor<lines.length){
        const path=lines[cursor];
        const limit=Math.min(path.length,offset+target-drawn);
        const i=Math.max(0,offset-2);
        ctx.strokeStyle=cursor<6?'#593f29de':'#714a28ae';
        ctx.lineWidth=weight*(cursor<6?1:.72)*(.96+.14*Math.sin(cursor*2.4));
        ctx.beginPath();ctx.moveTo(path[i],path[i+1]);
        for(let k=i+2;k<limit;k+=2){
          const j=Math.min(k+2,path.length-2);
          ctx.quadraticCurveTo(path[k],path[k+1],(path[k]+path[j])/2,(path[k+1]+path[j+1])/2);
        }
        ctx.stroke();
        drawn+=limit-offset;offset=limit;
        if(offset===path.length){cursor++;offset=0}
      }
      if(reveal>0 && photo.naturalWidth){
        photo.style.opacity=fade;
        canvas.style.opacity=1-fade;
      }
    }
    return {stage,loaded,draw};
  }

  // Art direction only. Preserve the formula's reading order and phase labels.
  // When the opening note is small or abstract, use a more distinct silhouette.
  const leadById={
    adieu:'鸢尾', adorn:'土耳其玫瑰', bliss:'玫瑰', breach:'玫瑰', bygone:'鸢尾',
    conflicts:'佛手柑', decree:'土耳其玫瑰', drift:'木兰花', entropy:'鸢尾',
    fall:'银冷杉', figment:'鸢尾', flash:'银冷杉', flirt:'五月玫瑰', gone:'广藿香',
    iris:'鸢尾', migration:'紫藤', origin:'广藿香', 'past-dream':'鸢尾', pause:'五月玫瑰',
    prejudice:'大马士革玫瑰', 'rising-sunset':'紫罗兰叶', shatter:'桂花', stay:'莲花',
    summer:'茉莉', tonight:'鸢尾', winter:'没药', herbarium:'苦橙叶'
  };
  // Centre of each layer on wide and narrow paper, width, tilt, stacking order.
  const positions=[
    [26,34,  25,31, 55,-17,1],
    [14,52,  13,49, 22,  1,5],
    [63,18,  60,15, 17, -9,1],
    [75,44,  77,43, 37, 20,3],
    [84,24,  84,22, 25,-14,4],
    [10,68,  10,64, 10, 21,4],
    [21,73,  19,75, 20,-17,3],
    [73,84,  73,85, 16, 13,5],
    [84,71,  86,76, 27, -8,3]
  ];
  const arrangements={6:[0,2,3,1,6,8],8:[0,1,2,3,4,6,7,8],9:[0,1,2,3,4,5,6,7,8]};
  function place(button,slot){
    const [x,y,nx,ny,size,angle,depth]=positions[slot];
    button.dataset.slot=slot;
    button.style.cssText=`--x:${x}%;--y:${y}%;--nx:${nx}%;--ny:${ny}%;--size:${size}%;--turn:${angle}deg;--depth:${depth}`;
  }

  window.mountRainSpecimens = (item,id) => {
    const hero=document.querySelector('.sj-product-hero');
    const copy=hero.querySelector('.sj-detail-copy');
    const palette=make('section','pf-palette');
    palette.setAttribute('aria-label',item.cn+'的香材');
    const note=make('div','pf-note-caption');
    note.id='pf-note-caption';
    note.setAttribute('aria-live','polite');
    note.setAttribute('aria-atomic','true');
    const views=[];
    const names=item.notes.flat();
    const count=names.length;
    const slots=arrangements[count].slice();
    const lead=names.indexOf(leadById[id]);
    if(lead>0)[slots[0],slots[lead]]=[slots[lead],slots[0]];
    let selected=null;
    function select(button,name,index) {
      const clear=selected===button;
      selected?.setAttribute('aria-pressed','false');
      selected=clear?null:button;
      hero.classList.toggle('pf-inspecting',!!selected);
      if(!selected){note.replaceChildren();return}
      button.setAttribute('aria-pressed','true');
      const title=make('p','pf-note-title',name);
      title.append(make('span','',stages[index]+(impressions.has(name)?' · 香调意象':'')));
      note.replaceChildren(title,make('p','pf-note-copy',item.details[name]));
      if(matchMedia('(max-width:800px)').matches && note.getBoundingClientRect().top<80){
        note.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'});
      }
    }
    item.notes.forEach((group,index)=>{
      const phase=make('div','pf-note-group');
      phase.setAttribute('role','group');
      phase.setAttribute('aria-label',stages[index]);
      for(const name of group){
        const button=make('button','pf-ingredient');
        button.type='button';
        button.setAttribute('aria-pressed','false');
        button.setAttribute('aria-controls',note.id);
        place(button,slots[views.length]);
        const view=specimen(name,slots[views.length]);
        views.push(view);
        button.append(view.stage,make('span','pf-note-name',name));
        button.addEventListener('click',()=>select(button,name,index));
        phase.append(button);
      }
      palette.append(phase);
    });
    palette.addEventListener('keydown',event=>{
      if(event.key==='Escape' && selected)select(selected);
    });
    const area=make('div','pf-observation');
    const intro=make('div','pf-intro');
    const closeups=copy.querySelector('.pf-details');
    const field=make('div','pf-composition');
    field.classList.toggle('pf-compact-name',item.cn.length<=4);
    copy.querySelector('.hero-en').after(area);
    intro.append(copy.querySelector('.hero-rain'),copy.querySelector('.hero-tags'));
    area.append(intro,note);
    copy.before(field);
    field.append(copy,palette);
    const film=copy.querySelector('.babel-film-entry');
    if(film)hero.append(film);
    hero.append(closeups);
    return {
      ready: Promise.all(views.map(view=>view.loaded)),
      paint(time,transition,end){
        const reveal=Math.max(0,Math.min(1,(time-transition)/(end-transition)));
        for(const view of views)view.draw(time/transition,reveal);
        closeups.style.opacity=reveal;
      }
    };
  };
})();
