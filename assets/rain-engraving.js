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

  function botanical(notes) {
    const material = notes.flat();
    const has = pattern => material.some(note => pattern.test(note));
    if (has(/粉红胡椒|黑胡椒|杜松|黑加仑/)) return 'pepper';
    if (has(/鸢尾|紫罗兰|紫藤/)) return 'iris';
    if (has(/柠檬|柑橘|佛手柑|青柠/)) return 'citrus';
    if (has(/玫瑰|牡丹/)) return 'rose';
    if (has(/柏|杉|雪松/)) return 'cedar';
    return 'herb';
  }

  const emblems = {sojourn:'rose',world:'prism',feast:'mask',cosmos:'orbit',seasons:'spring',after:'rain',herbarium:'herb'};
  window.mountRainEngraving = display => {
    const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('viewBox','0 0 500 500');
    svg.setAttribute('aria-hidden','true');
    svg.classList.add('rt-engraving');
    const corner = `<g class="rt-inset">
      <g transform="scale(.67 .92)"><g class="rt-vine">${print('scroll',0,0)}</g>
      </g><g class="rt-tendril">${print('drop',0,0)}</g>
      <use class="rt-emblem" href="#etch-rose"/>
    </g>`;
    svg.innerHTML = `<defs>${blocks}${specimens}${scroll}</defs>
      <g transform="translate(493 23)">${corner}</g>
      <g transform="translate(8 478) rotate(180) scale(.84)">${corner}</g>`;
    display.append(svg);
    const symbols = svg.querySelectorAll('.rt-emblem');
    const branches = svg.querySelectorAll('.rt-vine,.rt-tendril');
    let previous = -1;
    return {
      choose(group, notes) {
        const motif = emblems[group] || 'rose';
        symbols[0].setAttribute('href','#etch-' + motif);
        const plant = botanical(notes);
        symbols[1].setAttribute('href','#etch-' + plant);
        symbols[1].setAttribute('transform','rotate(165) scale(.94)');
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

