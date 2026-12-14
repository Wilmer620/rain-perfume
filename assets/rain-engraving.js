/* The two engraved corners use one set of line blocks. Coordinates are
   relative to the top-right corner, with the flower centre at (0, 0). */
(() => {
  'use strict';
  const repeat = (count, draw) => Array.from({length:count}, (_,i) => draw(i)).join('');
  const print = (id,x,y,angle=0,scale=1) =>
    `<use href="#etch-${id}" transform="translate(${x} ${y}) rotate(${angle}) scale(${scale})"/>`;
  const wreath = (id,n,r,scale,turn=0) => repeat(n,i =>
    `<g transform="rotate(${turn+i*360/n})">${print(id,0,-r,0,scale)}</g>`);

  // Tapered leaflets. Veins bend into the midrib in pairs.
  const leaf = `<g id="etch-leaf">
    <path fill="#f9f1e0" d="M0 0 Q-8-5-9-16 L-7-15 Q-9-23-6-30 L-5-28 Q-4-34 2-41 Q1-36 6-30 L6-32 Q10-24 8-19 L10-20 Q9-6 0 0Z"/>
    <path d="M0 2 Q-1-23 2-40"/>
    <g stroke-width=".55">${repeat(7,i=>{
      const y=-2-i*4.2, x=7.5-Math.abs(3-i)*1.25;
      return `<path d="M0 ${y} q-${x*.68} -3 -${x} -8 M0 ${y-1} q${x*.85} -3 ${x+1} -8"/>`;
    })}</g>
  </g>`;
  const blocks = `${leaf}
    <g id="etch-bud">
      <path fill="#f9f1e0" d="M0 1 C-12-4-8-17 0-23 C12-14 8-3 0 1Z"/>
      <path d="M0 1 C-1-8-9-10-8-14 M0 1 Q-3-10 8-15 M0-5 Q-5-14 0-22 Q5-16 3-10 M0-4 L0 6"/>
    </g>
    <g id="etch-petal">
      <path fill="#f9f1e0" d="M0 2 C-6-4-19-2-20-13 Q-19-24-9-22 Q-3-27 5-23 C16-25 22-17 17-10 C13-5 5-8 0 2Z"/>
      <path stroke-width=".8" d="M-18-12 C-18-22-9-17-6-21 C1-25 6-17 10-20 Q17-20 17-13"/>
      <path stroke-width=".58" d="M-5-1 Q-16-8-16-15 M-2-1 Q-13-10-12-16 M-1-2 Q-8-10-8-15 M0-2 Q1-13 6-17 M2-2 Q7-13 13-14 M4-3 Q11-10 15-10"/>
    </g>
    <g id="etch-rose">
      ${wreath('petal',6,14,1,9)}
      ${wreath('petal',5,8,.79,37)}
      ${wreath('petal',4,4,.55,8)}
      <path fill="#f9f1e0" d="M-8 2 Q-9-10 3-9 Q15-6 6 6 Q-4 12-8 2Z"/>
      <path d="M-8-1 Q3 13 6-1 Q6-7-2-6 Q-7-3-4 1 Q1 5 3-1 Q2-5-2-2 Q-1 0 1 0"/>
    </g>
    <g id="etch-lance">
      <path fill="#f9f1e0" d="M0 0 Q-19-15 0-37 Q19-17 0 0Z"/>
      <path d="M0 0 Q-5-18 0-34 M0 0 Q7-17 0-34 M0 0V-29"/>
    </g>
    <g id="etch-spring">${wreath('lance',8,3,.92)}${wreath('lance',8,4,.52,22.5)}
      <circle r="7" fill="#f9f1e0"/><circle r="4"/></g>
    <g id="etch-herb">${print('leaf',0,22,-46,1.28)}${print('leaf',0,22,41,1.24)}
      ${print('leaf',0,22,-4,1.52)}<path d="M0 17 Q-1 28 11 34"/></g>
    <g id="etch-rain">
      <path fill="#f9f1e0" d="M0-39 C-6-20-27-5-25 12 A25 25 0 0 0 25 12 C27-5 6-20 0-39Z"/>
      ${repeat(5,i=>`<path d="M0 -32 Q${-47+i*6} 13 0 33 Q${47-i*6} 13 0 -32Z"/>`)}
      ${print('bud',0,20,0,1.2)}
    </g>
    <g id="etch-orbit">
      <circle fill="#f9f1e0" r="32"/><circle r="29"/>
      ${repeat(4,i=>`<ellipse rx="43" ry="12" transform="rotate(${-42+i*32})"/>`)}
      <path fill="#f9f1e0" d="M0-24 Q2-2 21 0 Q2 3 0 24 Q-2 2-21 0 Q-2-2 0-24Z"/>
    </g>
    <g id="etch-prism">
      <path fill="#f9f1e0" d="M0-40 28-18 28 17 0 40 -28 17 -28-18Z"/>
      <path d="M0-40 14-12 28-18 15 11 28 17 0 40 15 11 14-12 0-40 -14-12 -15 11 0 40 -28 17 -15 11 -28-18 -14-12 14-12 0 0 -14-12 M-15 11 0 0 15 11Z"/>
      <path stroke-width=".65" d="M0-40V40 M-28-18 0 0 28-18 M-28 17 0 0 28 17"/>
    </g>
    <g id="etch-mask">
      ${print('lance',0,-5,-29,.96)}${print('lance',0,-5,29,.96)}${print('lance',0,-3,0,1.2)}
      <path fill="#f9f1e0" d="M0-4 Q16-24 40-19 Q35 23 10 18 L0 29 -10 18 Q-35 23-40-19 Q-16-24 0-4Z"/>
      ${[-1,1].map(k=>`<g transform="scale(${k} 1)"><path d="M6 6Q13-6 28-4Q20 11 6 6Z M2 9 Q13-14 36-13 Q29 17 9 14 M0 25 L6 14 M24-11 Q12-13 4-5"/></g>`).join('')}
    </g>`;

  const scroll = `<g id="etch-scroll">
    <path stroke-width="1.45" d="M-192 1 C-114 8-111-35-54-15 C-24-4-7 34 37 17 C63 7 70-33 34-31 C8-29 13 5 33 1 C46-2 42-19 34-15 Q28-11 35-8"/>
    <path stroke-width=".7" d="M-168 3 C-107 4-88-34-50-11 C-9 15 7 41 41 19 C70 1 65-37 33-34"/>
    <path d="M-132-4 C-98-17-52 26-78 33 C-99 40-105 8-83 12 C-72 15-84 27-86 19 M-81-19 Q-66-42-27-28 M-55-16 C-32-42 7-49 39-31"/>
    <path stroke-width=".65" d="M-190-3 Q-166 0-147-4 M-121-3 Q-86 1-94 20 M-45-17 Q-26-38-5-34"/>
    ${print('leaf',-110,-10,-40,.8)}
    ${print('leaf',-107,-12,-102,.88)}
    ${print('bud',-147,-5,-80,.95)}
    ${print('leaf',-66,-16,-55,.88)}
    ${print('leaf',-47,-10,-105,.92)}
    ${print('leaf',-37,-2,-129,1.13)}
    ${print('leaf',10,-31,55,.84)}
    ${print('bud',-43,-29,68,.88)}
  </g>
  <g id="etch-drop">
    <path stroke-width="1.5" d="M8-16 C64 50-18 76 20 122 C54 164 13 191-3 173 C-17 157 9 142 13 159 Q13 164 8 162"/>
    <path d="M11-20 C79 37-10 78 27 120 Q59 156 16 184 Q-4 202-3 235 M25 13 C62 48 82 2 61-2 Q46-5 48 12"/>
    <path d="M23 112 C20 81 63 82 58 50 C55 26 27 43 39 55 Q47 61 49 51 M23 80 C16 117-33 104-28 77 Q-23 60-9 72 Q-1 83-14 84"/>
    <path stroke-width=".65" d="M30 119 Q50 100 59 70 M21 120 Q28 137 19 151 M15 188 Q8 201 6 219"/>
    ${print('leaf',19,63,161,.88)}
    ${print('leaf',25,53,-141,.94)}
    ${print('leaf',25,38,-128,1.22)}
    ${print('leaf',26,30,76,.86)}
    ${print('leaf',24,100,52,.9)}
    ${print('bud',34,129,155,.94)}
    ${print('leaf',31,167,174,.8)}
    ${print('bud',6,192,-157,.88)}
  </g>`;

  // The smaller corner indexes a material present in the actual formula.
  const specimens = `
    <g id="etch-berry">
      <circle r="7" fill="#f9f1e0"/>
      <path d="M-5 1 Q-3 7 3 4 M-3-2 Q0-5 2-2 M0-4 L1 0 M4 2 L5-1" stroke-width=".85"/>
    </g>
    <g id="etch-pepper">
      <path d="M-18 32 Q-10 15 -9-17 M-15 22 Q1-8 19-15 M-1 4 Q11 4 22 13 M-8-8 Q0-18-4-26"/>
      ${print('leaf',-13,12,-22,1.12)}${print('leaf',-14,19,-84,.88)}
      ${print('leaf',-12,19,113,1.12)}
      ${[[1,-25],[12,-19],[22,-10],[29,0],[23,11],[10,10],[13,-3],[2,-9],[-2,1]].map(([x,y],i)=>print('berry',x,y,i*37,i%3===0?1.14:1)).join('')}
    </g>
    <g id="etch-citrus">
      ${print('leaf',-7,1,-38,1.14)}${print('leaf',-7,0,12,.96)}
      <circle cx="5" cy="7" r="26" fill="#f9f1e0"/>
      <g transform="translate(5 7)">
        <circle r="23.3" stroke-width=".65"/>
        ${repeat(9,i=>`<path transform="rotate(${i*40})" d="M-1-4 Q-10-20-5-20 Q0-22 5-20 Q9-20 1-4Z M0-7 L3-17 M-2-11 L-4-17" stroke-width=".86"/>`)}
      </g>
    </g>
    <g id="etch-iris">
      ${print('lance',0,6,-26,1.1)}${print('lance',0,5,24,1.16)}
      ${print('lance',0,5,0,1.3)}
      ${[-1,1].map(k=>`<g transform="scale(${k} 1)">
        <path fill="#f9f1e0" d="M-1 3 Q13-21 30-12 Q43-9 38 1 Q45 10 32 13 Q20 23 17 10 Q15 1-1 3Z"/>
        <path d="M2 1 Q22-7 30 7 M7 0 Q19-9 31-6 M13 2Q22 4 23 11"/>
      </g>`).join('')}
      ${print('petal',0,0,180,1.27)}${print('lance',0,0,180,.6)}
    </g>
    <g id="etch-cedar">
      ${[-47,-13,29,66].map((angle,i)=>`<g transform="translate(0 23) rotate(${angle}) scale(${i===1?1.16:.93})">
        <path d="M0 2 Q-3-25 0-54" stroke-width="1.7"/>
        ${repeat(10,k=>`<path d="M-1 ${-k*4.4} q-8-5 -${14-k} -16 M-1 ${-k*4.4} q8-5 ${14-k} -16" stroke-width="1"/>`)}
      </g>`).join('')}
      ${print('bud',0,25,135,.78)}
    </g>`;

  // Series seals are independent of the olfactory family printed on the card.
  const emblems = {sojourn:'compass',world:'spectrum',feast:'carnival',cosmos:'sky',
    seasons:'wheel',after:'shower',herbarium:'folio'};
  const families = {
    花香调:'rose',辛香调:'pepper',木质调:'timber',树脂调:'resin',
    柑橘调:'citrus',绿叶调:'herb',清新调:'breeze',绿意木质调:'grove'
  };
  const engravings = `
    <g id="etch-star"><path fill="#b68a45" stroke-width=".6" d="M0-6Q.8-.8 5 0Q.8.8 0 6Q-.8.8-5 0Q-.8-.8 0-6Z"/></g>
    <g id="etch-compass">
      <circle r="32"/><circle r="27" stroke-width=".7"/>
      ${repeat(48,i=>`<path transform="rotate(${i*7.5})" d="M0-32V${i%3?-30:-27}" stroke-width=".85"/>`)}
      ${repeat(8,i=>`<g transform="rotate(${45*i}) scale(${i%2?.58:1})">
        <path d="M-6-7 0-39 6-7 0 0Z" fill="#faf2df"/><path d="M0-38V0L6-7Z" fill="#b98d4b"/>
      </g>`)}
      <circle r="6" fill="#faf2df"/><circle r="2.7" fill="#976425"/>
    </g>
    <g id="etch-spectrum">
      ${repeat(18,i=>`<path transform="rotate(${i*20+10})" d="M0-29V${i%2?-37:-41}" stroke-width=".8"/>`)}
      ${print('prism',0,0,0,.89)}
      <path stroke-width=".6" d="M-21-15-13 7M-18-14-13 0M3-31 13-13M6 24 14 12M1 32 13 14"/>
    </g>
    <g id="etch-carnival">
      ${print('mask',0,4,0,.95)}
      ${[-1,1].map(k=>`<g transform="scale(${k} 1)">
        <path d="M11-5Q31-48 39-23Q39-14 30-19Q27-25 33-24M11 21Q15 25 17 30"/>
        <circle cx="17" cy="32" r="2.4"/><path d="M0 3L4 10L0 19L-4 10Z"/>
      </g>`).join('')}
    </g>
    <g id="etch-sky">
      ${print('orbit',0,0,0,.94)}
      <circle cx="-27" cy="22" r="5" fill="#e1b76c"/><circle cx="31" cy="-12" r="3.5" fill="#fff6de"/>
      ${print('star',-15,-20,0,.72)}${print('star',13,17,0,.6)}
    </g>
    <g id="etch-wheel">
      <circle r="37"/><circle r="32" stroke-width=".85" stroke-dasharray="1 3"/>
      ${repeat(4,i=>`<g transform="rotate(${90*i})"><path d="M0-7V-39M-5-34Q0-43 5-34"/>
        ${print('star',0,-37,0,.75)}</g>`)}
      ${print('spring',-14,-14,0,.31)}
      <circle cx="14" cy="-14" r="6"/>${repeat(12,i=>`<path transform="translate(14 -14) rotate(${i*30})" d="M0-8V-11"/>`)}
      ${print('leaf',6,5,135,.57)}
      ${repeat(6,i=>`<path transform="translate(-14 14) rotate(${i*60})" d="M0 0V-11 M-3-8L0-5L3-8"/>`)}
    </g>
    <g id="etch-shower">
      <ellipse cy="23" rx="38" ry="10"/><ellipse cy="23" rx="29" ry="6"/>
      <path d="M-33-17V0 M-27-28V-10 M32-12V5 M25-27V-16"/>
      ${print('rain',0,-6,0,.84)}
      ${print('star',-24,4)}${print('star',30,-23,0,.68)}
    </g>
    <g id="etch-folio">
      <path d="M0 32Q-16 21-36 24V-13Q-16-16 0-5Q17-15 36-13V24Q17 22 0 32ZM0-5V31M-40-9V28Q-13 25 0 35Q18 26 40 28V-9"/>
      ${[-1,1].map(k=>`<g transform="scale(${k} 1)">${repeat(4,i=>`<path stroke-width=".7" d="M7 ${6+5*i}q10-5 21-5"/>`)}</g>`).join('')}
      ${print('herb',0,-12,0,.83)}
    </g>
    <g id="etch-timber">
      <path d="M-31 12Q-41-4-20-18L3-31Q22-38 32-20Q43-5 26 9L3 28Z" fill="#f9f1e0"/>
      <path d="M-13-11L9-25M-4-10L16-22M3-8L24-17M9 4L29-10M9 13L29 0" stroke-width=".85"/>
      ${repeat(6,i=>`<path transform="translate(-12 10) scale(${1-.15*i})" fill="#faf0db" stroke-width="${1.35/(1-.14*i)}" d="M-22 2C-25-15-8-25 6-21C22-16 25 2 17 13Q4 29-12 20Q-22 14-22 2Z"/>`)}
      <path d="M-26-6L-14 7L-15-2M-1 11L10 9"/>
    </g>
    <g id="etch-resin">
      ${print('leaf',-2,-15,-67,.94)}
      <path fill="#fbf2de" d="M-18 19L-2-12 21-20 36-2 29 22 9 33Z"/>
      <path d="M-18 19L8 13 21-20 26 2 8 13 9 33M8 13L29 22 26 2 36-2M-2-12L8 13"/>
      <path fill="#f6deb1" d="M-20-22Q-24-9-32 2A12 12 0 1 0-9 2Q-17-10-20-22Z"/>
      <path d="M-28 3Q-29 9-23 11M-19-33V-27"/>
      ${print('star',4,-21)}
    </g>
    <g id="etch-breeze">
      ${repeat(4,i=>`<path transform="translate(0 ${i*6})" d="M-37 1C-11-28 3 24 37-5" stroke-width="${i%2?.85:1.55}"/>`)}
      <path d="M-27-17Q-8-9 13-17C31-25 10-39 6-27Q4-22 11-23M-13 27Q6 41 25 27"/>
      ${print('star',-11,-25)}${print('star',30,-18,0,.72)}
    </g>
    <g id="etch-grove">${print('cedar',7,-7,0,.73)}${print('timber',-8,13,0,.69)}</g>
    <g id="etch-setting">
      <circle r="46" fill="#faf3e1" stroke-width=".85"/>
      <circle r="43" stroke-dasharray=".85 3" stroke-width=".9"/>
      ${repeat(4,i=>`<g transform="rotate(${i*90+45})">
        <path d="M-16-44Q0-51 16-44" stroke-width=".72"/>${print('star',0,-47,0,.9)}</g>`)}
    </g>`;

  window.mountRainEngraving = display => {
    const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('viewBox','0 0 500 500');
    svg.setAttribute('aria-hidden','true');
    svg.classList.add('rt-engraving');
    const corner = `<g class="rt-inset">
      <g transform="scale(.67 .92)"><g class="rt-vine">${print('scroll',0,0)}</g>
      </g><g class="rt-tendril">${print('drop',0,0)}</g>
      <use href="#etch-setting"/>
      <use class="rt-emblem" href="#etch-rose"/>
    </g>`;
    svg.innerHTML = `<defs>${blocks}${specimens}${scroll}${engravings}</defs>
      <g transform="translate(485 24)">${corner}</g>
      <g transform="translate(15 477) rotate(180) scale(.91)">${corner}</g>`;
    display.append(svg);

    const symbols = svg.querySelectorAll('.rt-emblem');
    const branches = svg.querySelectorAll('.rt-vine,.rt-tendril');
    let previous = -1;
    return {
      choose(group, family) {
        const series = emblems[group];
        const scent = families[family];
        svg.dataset.series = group;
        svg.dataset.family = family;
        symbols[0].setAttribute('href','#etch-' + (series || 'compass'));
        symbols[1].setAttribute('href','#etch-' + (scent || 'herb'));
        symbols[1].setAttribute('transform','rotate(180) scale(.97)');
      },
      move(value) {
        if (Math.abs(previous - value) < .003) return;
        previous = value;
        branches.forEach((branch,i) => {
          const angle = Math.sin(value * 2.1 + i * 1.7) * (i % 2 ? 1.85 : 1.45);
          branch.setAttribute('transform','rotate(' + angle + ')');
        });
      }
    };
  };
})();

// The archive uses the proportions of the three strokes above RAIN.
// The two wings stretch to the column. The mark keeps its own aspect ratio.
(() => {
  const cards=document.querySelectorAll('#pastRain .rs-archive-card');
  if(!cards.length)return;
  const svg=(type,view,body)=>{
    const node=document.createElementNS('http://www.w3.org/2000/svg','svg');
    node.setAttribute('class',type);
    node.setAttribute('viewBox',view);
    node.setAttribute('preserveAspectRatio','none');
    node.setAttribute('aria-hidden','true');
    node.setAttribute('focusable','false');
    node.innerHTML=body;
    return node;
  };
  function foil(id) {
    return `<defs><linearGradient id="${id}">
      <stop stop-color="#977132"/><stop offset=".24" stop-color="#e0bb64"/>
      <stop offset=".46" stop-color="#a47527"/><stop offset=".65" stop-color="#f4d98b"/>
      <stop offset=".87" stop-color="#916024"/><stop offset="1" stop-color="#cc9745"/>
    </linearGradient></defs>`;
  }
  function rule(i) {
    const line=document.createElement('span');
    line.className='rs-rule';
    line.setAttribute('aria-hidden','true');
    const wing=(side)=>{
      const id='rs-gold-'+i+'-'+side;
      const a=9+Math.sin(i*2.4+side)*5, b=3.5+Math.cos(i+side*2)*2;
      const flow=`M0 20 C120 20 166 ${20-a} 260 20 S406 ${20+b} 500 20`;
      return svg('rs-wing','0 0 500 40',foil(id)+
        `<g stroke="url(#${id})" fill="none">
          <path d="${flow}" stroke-width=".88" opacity=".76"/>
        </g>
        <path class="rs-glint" d="${flow}" pathLength="100" stroke="#fff3ba" stroke-width="1.45" fill="none"/>
        <circle cx="495" cy="20" r="1.8" fill="#b78539"/>`);
    };
    const mark=svg('rs-rain','0 0 48 40',`
      <g fill="none" stroke="#996d2a" stroke-linecap="round">
        <path d="M16 11v14" stroke-width="1"/>
        <path d="M24 9v18" stroke-width="1.3"/>
        <path d="M32 13v10" stroke-width=".8"/>
        <path d="M9 28 Q24 33 39 28 M16 32 Q24 34 32 32" stroke-width=".65"/>
      </g>
      <circle class="rs-bead" cx="24" cy="6" r="1.6" fill="#b88531"/>`);
    line.append(wing(0),mark,wing(1));
    return line;
  }

  const archive=document.querySelector('#pastRain');
  const visible=new IntersectionObserver(items=>{
    for(const item of items)item.target.classList.toggle('rs-visible',item.isIntersecting);
  },{rootMargin:'60px'});
  cards.forEach((card,i)=>{
    if(i)card.prepend(rule(i));
    card.style.setProperty('--rs-delay',(-i*1.63%8)+'s');
    visible.observe(card);
  });

  // A single uninterrupted stroke in archive coordinates. Every turn at a
  // photograph also forms the entrance to the next one.
  const plates=Array.from(cards,card=>card.querySelector('.rs-scene'));
  const ink=svg('rs-thread','0 0 1 1','');
  archive.append(ink);
  function drawThread(){
    const area=archive.getBoundingClientRect();
    if(!area.height)return;
    const mobile=matchMedia('(max-width:679px)').matches;
    const boxes=plates.map(el=>el.getBoundingClientRect());
    const stops=[],seals=[],cuts=[],weight=[];
    // Interrupt both strands only at the actual crossing with a divider.
    archive.querySelectorAll('.rs-rule').forEach(rule=>{
      const box=rule.getBoundingClientRect(), center=box.top-area.top+box.height/2;
      const step=mobile?7:5;
      for(let j=-3;j<=3;j++)cuts.push(`<rect y="${center+step*j-step*.23}" width="100%" height="${step*.46}" fill="black"/>`);
    });
    const motifs=['rose','mask','iris','orbit','iris','spring','cedar','herb','prism','orbit','spring','pepper','bud','rain'];
    const stop=(y,color,alpha=1)=>stops.push(`<stop offset="${y/area.height}" stop-color="${color}" stop-opacity="${alpha}"/>`);
    let path='',companion='';
    boxes.forEach(({left,right,width:w,height:h,top,bottom},i)=>{
      const t=top-area.top, b=bottom-area.top;
      for(const [y,a] of [[t-16,0],[t+2,1],[t+h*.26,.5],[t+h*.58,1],[b-4,.85],[b+18,0]]){
        weight.push(`<stop offset="${y/area.height}" stop-color="#c18a36" stop-opacity="${a}"/>`);
      }
      const reverse=!mobile&&i%2===1;
      const x=f=>(reverse?right-w*f:left+w*f)-area.left;
      const sign=reverse?-1:1;
      const edge=x(1)+sign*6;
      const entrance=x(mobile?.14:i?.82:.07);
      const sweep=5+Math.sin(i*2.3)*4;
      if(!i) path=`M${entrance} ${t-5}`;
      else{
        const last=boxes[i-1].bottom-area.top;
        const crossing=cards[i].querySelector('.rs-rule').getBoundingClientRect();
        const middle=crossing.top-area.top+crossing.height/2;
        if(mobile)stop(last+46,'#b57c31',.18);
        stop(middle,'#a96e18',mobile?.47:.58);
        if(mobile)stop(middle+38,'#b57c31',.21);
        if(mobile){
          const margin=x(0)-12;
          path+=` C${margin-3} ${last+10} ${margin} ${last+28} ${margin} ${last+60}
             S${margin-3} ${t-38} ${margin} ${t-23} Q${margin+3} ${t-5} ${entrance} ${t-5}`;
        }else{
          path+=` C${x(.43)} ${last+6} ${x(.58)} ${t-5} ${entrance} ${t-5}`;
        }
      }
      stop(t-10,'#ad782c',.85); stop(t+4,'#c19347');
      stop(t+.23*h,'#936027'); stop(t+.45*h,'#e4ba60');
      stop(t+.63*h,'#986324'); stop(b-3,'#d5aa4c'); stop(b+10,'#a77828',.76);
      if(!i||mobile)path+=` C${x(.43)} ${t-5} ${x(.55)} ${t+sweep} ${x(.82)} ${t-5}`;
      path+=` C${edge} ${t-12} ${edge+sign*6} ${t+.08*h} ${edge} ${t+.27*h}
        C${edge-sign*24} ${t+.66*h} ${edge+sign*26} ${b+6} ${x(.77)} ${b+6}`;
      if(mobile||i===boxes.length-1)path+=` C${x(.56)} ${b+6} ${x(.34)} ${b-sweep} ${x(.09)} ${b+5}`;
      // The fine return edge diverges only around the plate and rejoins
      // the main stroke before it leaves the photograph.
      companion+=`M${entrance} ${t-5}`;
      if(!i||mobile)companion+=` C${x(.34)} ${t+4} ${x(.59)} ${t-14} ${x(.82)} ${t-5}`;
      companion+=` C${edge+sign*11} ${t+3} ${edge-sign*13} ${t+.12*h} ${edge} ${t+.27*h}
        C${edge+sign*12} ${t+.57*h} ${edge-sign*27} ${b-5} ${x(.77)} ${b+6}`;
      if(mobile||i===boxes.length-1)companion+=` C${x(.56)} ${b+11} ${x(.3)} ${b+1} ${x(.09)} ${b+5}`;
      const scale=mobile?.53:.61;
      seals.push(`<use href="#etch-${motifs[i]}" transform="translate(${edge-sign*12} ${t+7}) scale(${scale})"/>`);
    });
    ink.setAttribute('viewBox',`0 0 ${area.width} ${area.height}`);
    ink.innerHTML=`<defs>
        <linearGradient id="rs-wire" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="${area.height}">${stops.join('')}</linearGradient>
        <linearGradient id="rs-foil" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="${area.height}">${weight.join('')}</linearGradient>
        <mask id="rs-stitches" maskUnits="userSpaceOnUse" x="0" y="0" width="100%" height="100%"><rect width="100%" height="100%" fill="white"/>${cuts.join('')}</mask>
        <path id="rs-gold-path" d="${path}"/>
      </defs>
      <g mask="url(#rs-stitches)">
        <use href="#rs-gold-path" stroke="url(#rs-foil)" stroke-width="3.2"/>
        <use href="#rs-gold-path" stroke="url(#rs-wire)" stroke-width="1.16"/>
        <use href="#rs-gold-path" class="rs-sheen" stroke="#fff0ad" stroke-width="1.5"/>
      </g>
      <path d="${companion}" stroke="url(#rs-wire)" stroke-width=".87"/>
      <g stroke="#92632d" stroke-width="1.2" stroke-linejoin="round">${seals.join('')}</g>`;
  }
  const layout=new ResizeObserver(drawThread);
  layout.observe(archive);
  plates.forEach(el=>layout.observe(el));
})();
