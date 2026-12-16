/* Bottle studies. Measurements are in units of 1/400 of the bottle height,
   with x=0 along the centre of the glass. */
(() => {
  'use strict';
  const suites = {
    sojourn: {blur:'bb9f6e', conflicts:'435c32', flirt:'cc6249', babel:'62727b', breach:'493126', adieu:'b1772b', iris:'563584', sunandmoon:'cf770c', figment:'193357'},
    world: {pause:'991f2a', 'our-melody':'d55b14', 'last-word':'f1b516', respiration:'657844', 'rising-sunset':'138482', 'past-dream':'244876', prejudice:'734995', adorn:'60534e'},
    feast: {face:'df9565', gone:'322d39', wait:'c57509', bliss:'ee6b5b', stay:'abaf70', decree:'8d151c', tonight:'722f18'},
    cosmos: {flash:'6079a4', present:'b5b973', bygone:'b57043', lightyear:'292b7f', origin:'654223', entropy:'292838'},
    seasons: {spring:'e0a28c', summer:'91a13e', autumn:'c16614', winter:'849fb2', migration:'e4a232'},
    after: {fall:'7098b4', drift:'91abb9', shatter:'a17441', renew:'57534d'},
    herbarium: {'grass-rain':'7c9c68', woodrise:'ba762c', herbarium:'365946'}
  };
  const ink = '#362c25', brass = '#a06a2b', white = '#fffef5';
  const quiet = matchMedia('(prefers-reduced-motion: reduce)');
  const sample = document.createElementNS('http://www.w3.org/2000/svg','path');

  // Paths are sampled only when a study is made. The same pencil marks survive
  // a pause, a replay or a change in frame rate.
  function study(id, drawingTime) {
    const suite = Object.keys(suites).find(key => suites[key][id]);
    const color = '#' + suites[suite][id];
    const reflection = {
      conflicts: { light:'#b6c577', shade:'#243e29', foot:'#c1a151' },
      figment: { light:'#98bccd', shade:'#10233d', foot:'#b88249' }
    }[id];
    const number = Object.keys(suites[suite]).indexOf(id) + 1;
    let seed = [...id].reduce((a,c) => a*31+c.charCodeAt(0)|0, 17);
    const rand = () => ((seed = Math.imul(1664525,seed)+1013904223 >>> 0) / 4294967296);
    const vary = n => (rand()-.5)*n;
    const strokes = [];
    let time = 0, sx = 1, sy = 1;
    const outlines = [];
    function fitBody(width,height){
      sx=width;
      sy=height;
    }
    function pen(d, width=1.6, strength=.83, tone=ink, speed=1, clip=null, transform=null) {
      sample.setAttribute('d',d);
      const length = sample.getTotalLength();
      if (!length) return;
      const steps = Math.max(3,Math.ceil(length / 2.3));
      const phase = rand()*6.28;
      const points = [];
      const wobble = Math.min(1,length/80);
      for (let j=0;j<=steps;j++) {
        const t=j/steps, s=t*length;
        let {x,y}=sample.getPointAtLength(s);
        if(transform) [x,y]=transform(x,y);
        const drift = wobble*(.56*Math.sin(s*.067+phase)+.33*Math.sin(s*.16+phase));
        const pressure = (.45+.55*Math.sin(t*Math.PI)**.46) * (1+.19*Math.sin(s*.11+phase)+vary(.27));
        points.push([x+drift+vary(.45), y+drift*.7+vary(.45),pressure]);
      }
      // Short hatches come in flurries. Long outlines decelerate before a lift.
      const duration = (16 + Math.pow(length,.83)*3.3)*(1+vary(.32))/speed;
      strokes.push({sx, sy, points, tone, width, strength, clip, start:time, duration});
      time += duration + (11+rand()*30)/speed;
    }
    const line = (x,y,u,v,...args) => pen(`M${x} ${y}L${u} ${v}`,...args);
    const guide = d => pen(d,.91,.35,ink,2.3);
    const fine = (d,tone=ink) => pen(d,1.05,.58,tone,1.6);
    const dark = (d,tone=ink) => pen(d,2.35,.86,tone);
    const oval = (x,y,w,h,width=1.1,a=.66,tone=ink) =>
      pen(`M${x-w} ${y}a${w} ${h} 0 1 0 ${2*w} 0a${w} ${h} 0 1 0 ${-2*w} 0`,width,a,tone,1.6);
    function hatch(x,y,w,h,count,slant=12,tone=ink,weight=1.15) {
      for(let i=0;i<count;i++) {
        const u=x+i*w/count+vary(2);
        line(u,y+vary(4),u-slant,y+h+vary(4),weight,.28+rand()*.42,tone,7);
      }
    }
    function shape(d) {
      outlines.push({d,sx,sy});
      pen(d,2.15,.9);
      pen(d,1,.48,ink,2.7,null,(x,y)=>[x+1.6*Math.sin(y/32+1),y+1.75*Math.cos(x/23)]);
    }
    // Broad sweeps of coloured pencil stay inside the inner glass. Leave a
    // narrow highlight on the left, then reinforce the shadow at the right.
    function shade(d,w,top,bottom,tone=color) {
      const clip=new Path2D(d);
      const count=32;
      for(let i=0;i<=count;i++){
        const x=(i/count*2-1)*w;
        const y=top+vary(15), end=bottom+vary(24);
        const x1=x+w*.21, x2=x-w*.21;
        let tint=id==='migration'?['#dd7565','#d6ad23','#8aa455','#7c98c3'][Math.min(3,Math.floor(i/count*4))]:tone;
        const strength=(Math.abs(x/w+.55)<.12?.045:.12+rand()*.09)+(i/count)**4*.14;
        // Leave the paper showing through the fine reflection on the left.
        if(reflection) {
          if(i>=5 && i<=9) tint=reflection.light;
          if(i>=27) tint=reflection.shade;
        }
        line(x1,y,x2,end,4*w/count,reflection?strength*1.48:strength,tint,10,clip);
      }
      for(let i=0;i<22;i++){
        const y=bottom-(bottom-top)*i/21;
        const glint=reflection && i<3 ? reflection.foot : tone;
        line(w*.48+vary(.45*w),y+18,w+2,y-18,1+rand()*2,.45,glint,9,clip);
      }
      pen(d,1.35,.7,tone,2);
    }
    function band(w,y,h,tone=ink) {
      oval(0,y,w,Math.min(4,w*.09),1.2,.8,tone);
      pen(`M${-w} ${y}v${h}q${w} 7 ${w*2} 0v${-h}`,1.9,.92,tone);
      hatch(-w+7,y+3,w*1.82,h-3,Math.ceil(w*.44),5,tone,2.1);
      line(-w*.55,y+3,-w*.58,y+h,3,.85,white,3);
      line(w*.68,y+3,w*.68,y+h,3,.72,tone,2);
    }
    function knot(y,tone) {
      pen(`M-48 ${y}q46 -8 93 0q19 3 7 14q-12 4 -8 -10q8 -12 19 3t39 10`,2.7,.93,tone);
      pen(`M-48 ${y+4}q51 -9 97 -1q9 14 26 16t17 11`,1.6,.9,tone);
    }
    const special = {figment:[90,191,88],adorn:[94,145,67],tonight:[106,130,70]};
    const [half, shoulder, foot] = special[id] || {
      sojourn:[108,122,105], world:[106,86,75], feast:[119,121,78],
      cosmos:[42,91,35], seasons:[70,135,44], after:[81,119,35], herbarium:[95,70,95]
    }[suite];
    {
      guide('M1 -24L-1 423');
      guide(`M${-half-34} ${shoulder+1}l${half*2+70} -2`);
      guide(`M${-foot-54} 401l${foot*2+133} -2`);
      for(const side of [-1,1]) {
        line(side*half,shoulder-24,side*(half+vary(4)),416,.87,.35,ink,3);
        line(side*half-5,shoulder+6,side*half+6,shoulder-6,1.4,.5,ink,2);
      }
      oval(0,399,foot+9,7,.9,.3);
    }
    const guideEnd=strokes.length;
    let markY, markScale=1;
    if(suite==='sojourn'){
      // Stepped metal stopper, square shoulders and thick, bevelled foot.
      const crown=id==='figment';
      if(crown){
        dark('M-5 87L-36 72L22 44L-21 29L16 7');
        pen('M9 88L-33 74L-3 61L-4 49L21 43L-18 31L19 8L17 4',4);
        oval(17,5,4,4,3); hatch(-21,69,30,9,9,3);
      }
      if(crown)sx=.84;
      band(78,crown?87:1,crown?16:20);
      pen(crown?'M-78 103L-64 122H64L78 103':'M-78 21V35L-59 51L-53 67H53L59 51L78 35V21');
      if(!crown) {
        dark('M-76 36Q-5 40 77 35'); pen('M-59 51Q0 54 59 51');
        hatch(-67,23,143,13,36,9);hatch(-49,40,106,26,25,10,brass,2.5);
        band(47,70,24);band(51,96,20,brass);
      } else {
        band(53,125,21);band(46,150,22);band(44,173,17,brass);
        fitBody(.83,.75);
      }
      if(id==='blur') {
        pen('M-52 82Q12 80 50 93L53 111Q-6 99 -54 115Z',1.4,.8,'#887664');
        hatch(-42,86,96,20,25,10,'#978166',2.8);
      }
      if(id==='conflicts'||id==='flirt')knot(101,id==='flirt'?'#972718':ink);
      shape('M-108 280L-107 130Q-107 121 -99 122L101 122Q108 122 108 131L107 394Q107 400 100 400L-101 400Q-108 400 -108 392L-108 278');
      fine('M-100 391L-99 129L98 129L100 391Z');
      pen('M-105 126L-88 144Q0 152 88 143L106 126');
      shade('M-88 143Q0 149 88 143L76 324Q75 350 53 351H-53Q-77 351 -78 325Z',87,144,350);
      dark('M88 144L77 317Q76 350 60 351L-54 351',reflection?.shade);
      fine('M-91 135L-82 327Q-80 359 -54 359L54 359Q84 359 83 321L92 138',reflection?.light);
      fine('M-108 399L-83 375Q-5 362 84 375L107 398');
      hatch(92,145,12,194,6,6);hatch(-90,360,190,28,34,14,ink,.95);
      if(id==='iris'||id==='sunandmoon')for(let r=35;r>0;r-=6){
        oval(0,207,r,r,1.3,.75,brass);if(id==='sunandmoon')break;
      }
      if(id==='babel')hatch(-77,150,157,171,30,0,ink,.84);
      if(id==='breach')dark('M-3 144L2 169L-3 176L2 194L-2 208L3 230L1 251',brass);
      if(id==='adieu')fine('M-83 188L-32 215L-36 233L-53 239L-45 278L-76 269',brass);
      markY=304;
    } else if(suite==='world'){
      const crown=id==='adorn';
      if(crown) {
        shape('M-22 63L-35 24L0 0L35 25L22 63Z');
        dark('M0 1V50L-34 24L-22 63L32 25L22 63L-33 25',brass);
      }
      band(crown?39:50,crown?65:2,crown?55:57,brass);
      if(crown){band(27,122,21);fitBody(.9,.81)}
      if(!crown){
        pen('M-39 5L-39 58');
        fine('M0 6V60');dark('M27 5V58');hatch(31,7,17,50,7,1);
        band(32,63,17);
      }
      shape('M-104 308L-77 109Q-76 91 -36 85H34Q73 90 77 110L105 306L90 369L65 392Q0 407 -64 392L-91 368L-104 308');
      shade('M-65 115Q0 102 65 114L64 278Q64 339 39 343Q0 349 -42 342Q-66 339 -65 281Z',66,109,348);
      oval(0,97,43,9);
      for (const s of [-1,1]){
        const facet=d=>pen(d,1.66,.79,ink,1.6,null,(x,y)=>[s*x,y]);
        facet('M32 87L66 122L100 288L72 348L52 392L41 353L61 320L68 122L79 105');
        facet('M75 112L98 272L91 368L65 349L86 186L44 94');
        facet('M39 350L67 343L52 384L90 367');
        hatch(s*74,145,10,140,7,-s*12,crown?ink:color,1.6);
      }
      dark('M-55 337Q0 352 49 341'); fine('M-49 385Q1 377 51 386');
      markY=238;
    } else if(suite==='feast'){
      const crown=id==='tonight';
      if(crown) {
        shape('M0 57Q-37 51 -31 14Q-11 14 0 0Q12 15 31 13Q36 48 0 57');
        dark('M-29 26Q-12 23 -6 39Q-25 43 -29 26');
        dark('M29 26Q12 23 6 39Q25 43 29 26');
        pen('M0 0V52',3,.85,brass);band(38,59,18,brass);fitBody(.9,.97);
      } else {
        band(47,4,24);band(34,30,14);band(39,46,9,brass);
      }
      shape(`M-32 ${crown?79:54}Q-32 114 -47 122C-147 158 -124 252 -81 381Q-76 402 0 400Q76 402 81 381C124 252 147 158 47 122Q32 114 32 ${crown?79:54}`);
      oval(0,125,45,8);
      fine('M-26 65Q-26 116 -35 123Q-93 147 -97 191');
      shade('M-42 129C-132 173 -111 246 -78 351Q0 366 78 351C111 246 132 173 42 129Z',115,125,358);
      pen('M-46 134C-126 181 -99 256 -72 348Q0 364 74 349');
      dark('M59 137C140 184 104 262 77 351Q72 361 25 360');
      fine('M-111 204Q-121 231 -75 379Q-36 400 73 386');
      hatch(-69,359,148,27,39,5);oval(0,389,74,9);
      if(id==='bliss') knot(114,'#b22722');
      if(id==='stay')for(let i=0;i<4;i++)guide(`M-97 ${180+i*45}q90 14 194 0`);
      markY=302;
    } else if(suite==='cosmos'){
      shape('M-12 52C-85 11 1 -20 35 19C69 65 -65 45 -33 65C-19 74 27 48 37 66L20 72');
      dark('M-16 46C-73 7 2 -12 31 21C55 53 -46 44 -37 64');
      fine('M-28 55Q8 35 28 58T-22 73');band(23,70,16);
      shape('M-37 397L-42 114L-31 90H31L42 114L36 394Q33 404 -37 397');
      shade('M-24 102L24 102L20 350Q20 375 0 374Q-20 375 -20 350Z',24,104,373);
      for(const s of [-1,1]){
        pen('M30 93L33 116L28 397',2,.84,ink,1.4,null,(x,y)=>[x*s,y]);
        line(s*26,104,s*21,366,1.25,.68,ink,2);
        hatch(33*s,124,6,260,4,s*6);
      }
      pen('M-41 115H42'); oval(0,392,35,6); oval(0,96,31,5);
      if(id==='lightyear')fine('M-37 150L34 167L-32 205');
      if(id==='flash')fine('M-37 210L36 167');
      markY=201;markScale=.52;
    } else if(suite==='seasons'){
      shape('M0 0Q-45 62 -20 121Q0 127 20 121Q45 62 0 0');
      shade('M0 1Q-41 76 -18 121H18Q41 76 0 1',28,4,124,id==='winter'?'#99856e':color);
      dark('M1 6Q-31 69 -11 119',brass);fine('M2 8Q19 71 6 118');
      band(21,124,10,brass);
      shape('M-23 134C-47 187 -103 266 -46 394Q-35 405 46 396C96 268 56 222 23 134');
      shade('M-19 137C-64 226 -83 281 -45 366Q0 378 45 366C77 282 62 224 18 137Z',67,137,370);
      dark('M18 138C7 213 -62 241 4 370',brass);
      fine('M14 136C-2 226 -75 243 1 370');
      fine('M-23 151C-50 221 -91 269 -37 395');
      oval(0,369,51,7);oval(0,395,45,5);
      hatch(-36,378,80,14,18,7,brass);
      for(let i=0;i<9;i++) {
        const y=326-i*10;
        pen(`M-12 ${y}Q-34 ${y-23} -55 ${y-21}`,.82,.5,color,3);
      }
      if(id==='migration'){markY=323;markScale=.72}
    } else if(suite==='after'){
      shape('M-20 69Q-41 32 0 0Q41 32 20 69Z');
      pen('M-15 65L-23 38L0 4L23 38L14 66L0 18L-15 65');
      band(23,67,7,brass);
      shape('M-19 75C-26 173 -151 282 -38 393Q-29 405 38 394C151 282 26 173 19 75');
      shade('M-23 121C-46 196 -121 342 0 353C121 342 46 196 23 121Z',76,119,355);
      dark('M25 122C60 229 112 344 1 358Q-67 354 -67 293');
      fine('M-12 77C-42 199 -121 273 -28 391L27 394Q45 351 65 338');
      oval(0,122,26,4);oval(0,393,36,6);
      hatch(-36,362,81,23,24,5,id==='shatter'?brass:ink);
      for(let j=0;j<26;j++){
        const x=vary(94),y=240+rand()*84;
        if(id==='drift')line(x,y,x+16,y-24,6,.52,white,5);
        else line(x,y,x+.4,y+1,1+rand()*2,.6,color,5);
      }
      markY=244;markScale=.85;
    } else {
      band(33,2,51);hatch(-27,5,59,45,21,0,ink,2);band(29,56,10,brass);
      shape('M-95 245L-95 78L-89 71L0 66L89 71L95 77V394L91 400H-92L-95 395V244');
      shade('M-84 82Q0 88 84 82L78 339Q78 357 62 359H-62Q-76 357 -78 339Z',84,82,360);
      fine('M-91 73L-84 82L-79 346Q-78 365 -66 366H65Q81 365 81 345L85 82L92 75');
      oval(0,81,52,6);pen('M-93 393Q0 387 94 393');
      const label='M-60 115H60V265H-60Z';
      const paper=id==='herbarium'?'#30493b':white;
      for(let x=-54;x<60;x+=10)line(x,107,x,273,16,1,paper,6,new Path2D(label));
      pen(label,1.6,.89,brass);fine('M-55 120H55V260H-55Z',brass);
      if(id==='herbarium'){
        dark('M-19 193L20 169L5 215Z',brass);pen('M19 170L-9 203',3,.9,white);
      } else {
        for(const s of [-1,1]){
          pen(`M0 220q${s*4} -34 ${s*17} -46`,1.6,.8,color);
          for(let k=0;k<4;k++)pen(`M${s*(k*3+3)} ${214-k*9}q${s*14} -4 ${s*15} -13q${-s*12} 3 ${-s*15} 13`,1.7,.79,color,2);
        }
      }
      markY=155;markScale=1.38;
    }

    // The brand, series number and signature are also drawn as centre lines.
    if(markY) {
      const tone=id==='herbarium'?white:ink;
      const stamp=(x,y)=>[x*markScale,markY+y*markScale];
      if(!['herbarium','seasons'].includes(suite)){
        for(const x of [-6,0,6])pen(`M${x} -26V${x?-68:-80}`,1.55,.85,brass,1.8,null,stamp);
        oval(0,markY-81*markScale,2,2,2,.9,brass);
      }
      for(const d of ['M-29 0V-13Q-16 -15 -20 -9Q-21 -6 -29 -6L-24 -6L-18 1','M-14 0L-8 -14L-2 0','M-12 -5H-4','M4 -13H10','M7 -13V0','M4 0H10','M16 0V-14L27 0V-14']){
        pen(d,1.5,.95,tone,1.45,null,stamp);
      }
      if(suite!=='herbarium'){
        const digits=['','M1 14L5 11V19','M1 13Q5 7 6 13L1 19H7','M1 11Q10 10 3 15Q10 18 1 19','M4 11L0 16H7L5 16V11V19','M7 11H2L1 15Q9 13 6 18Q5 20 1 19','M6 10Q-2 16 3 19Q8 20 6 15Q4 13 1 16','M1 11H7L2 20','M3 15C-4 8 12 10 4 15C-4 20 12 21 3 15','M6 15Q0 18 1 12Q6 8 6 14L3 20'];
        pen('M-4 11C-9 11 -8 20 -4 19C0 18 -1 10 -4 11',1.2,.8,ink,2,null,stamp);
        pen(digits[number],1.25,.87,ink,2,null,stamp);
      }
    }

    fitBody(1,1);
    for(let i=0;i<20;i++){
      const left=-foot+vary(44),right=foot+vary(68)+21;
      line(left,400+vary(9),right,402+vary(12),.65+rand()*2,.16,ink,7);
    }
    const signAt=strokes.length;
    {
      const glyphs=[...window.RainIngredients[id].en].map(ch=>script[ch]||script[ch.toLowerCase()]);
      const span=glyphs.reduce((sum,[w])=>sum+w,0);
      const size=Math.min(1.62,177/span);
      let cursor=0;
      time+=180;
      for(const [width,paths] of glyphs){
        const lift=vary(.9);
        for(const d of paths.split('|').filter(Boolean)){
          pen(d,1.53,.94,ink,1.45,null,(x,y)=>[
            213+(cursor+x-y*.3-span)*size,421+(y+lift)*size-(cursor-span)*.12*size
          ]);
        }
        cursor+=width;
      }
      pen(`M${195-span*size} ${434+span*size*.12}Q165 429 228 425`,1.35,.86,brass,1.3);
    }
    // First locate the whole silhouette in light graphite, then go back
    // over it in ink. Reserve the same writing time even on ornate editions.
    const detail=strokes.splice(guideEnd, signAt-guideEnd);
    const signature=strokes.splice(guideEnd);
    for(const {d,sx,sy} of outlines){
      fitBody(sx,sy);
      pen(d,1.55,.58,ink);
    }
    const rough=strokes.splice(guideEnd);
    // Each pass takes a fraction of the drawing time, including pen lifts.
    function pace(group,from,to){
      const first=group[0].start;
      const end=group[group.length-1];
      const ratio=(to-from)*drawingTime/(end.start+end.duration-first);
      for(const stroke of group){
        stroke.start=from*drawingTime+(stroke.start-first)*ratio;
        stroke.duration*=ratio;
      }
    }
    pace(strokes,0,.11);
    pace(rough,.116,.26);
    pace(detail,.27,.78);
    pace(signature,.80,.96);
    return {strokes:[...strokes,...rough,...detail,...signature],signAt:signAt+rough.length};
  }

  // Width and pen lifts for a slanted, single-line hand.
  const script = {
    ' ':[7,''], ',':[4,'M2 -1L0 4'], '&':[15,'M14 -9C8 6 -5 0 6 -9C16 -18 3 -22 4 -12Q6 -2 16 1'],
    A:[17,'M-3 1Q2 1 11 -19L14 0L18 -2|M0 -5L16 -8'],
    B:[16,'M4 -16L2 1|M-1 -12C3 -23 24 -19 6 -10C26 -13 10 4 1 -1'],
    C:[16,'M13 -12C22 -26 -4 -16 2 -2Q6 4 17 -5'],
    D:[18,'M4 -16L2 0|M-2 -14C11 -26 26 -9 9 -1Q0 3 -1 -3'],
    E:[15,'M13 -14C17 -22 -2 -17 7 -10C-7 -6 2 6 16 -4'],
    F:[14,'M-2 -13Q0 -18 18 -18|M9 -18Q3 3 0 0|M-1 -7L12 -10'],
    G:[17,'M14 -13C20 -25 -2 -16 2 -2Q6 4 14 -8Q13 12 3 9Q0 6 17 -4'],
    H:[17,'M5 -18L1 1|M-2 -6L17 -11|M15 -18Q9 7 18 -4'],
    I:[9,'M-2 -16L12 -19|M6 -17L2 0|M-3 1L10 -2'],
    L:[14,'M-2 -7Q11 -11 8 -18Q4 -20 3 -7Q3 -1 -2 1Q3 -3 10 0L16 -2'],
    M:[23,'M-2 0Q2 3 5 -18L9 -2L18 -18Q15 6 23 -3'],
    N:[18,'M-3 0Q2 2 3 -18L13 0Q13 -20 18 -19'],
    O:[17,'M14 -16C8 -22 -2 -7 3 -1C11 5 22 -15 12 -17Q5 -16 8 -11'],
    P:[16,'M5 -17L1 1|M-2 -13C9 -27 24 -11 5 -8'],
    R:[17,'M5 -17L1 0|M-2 -12C10 -29 24 -10 5 -9Q11 -9 14 -1L18 0'],
    S:[14,'M13 -14C15 -24 -7 -15 6 -10C24 -5 1 5 0 -2L3 -5'],
    T:[15,'M-2 -14Q-1 -17 19 -19|M9 -17Q4 3 1 0'],
    W:[23,'M-3 -14Q5 -26 4 0L13 -16L14 0Q24 -13 21 -19'],
    a:[10,'M8 -7C5 -15 -4 0 2 0Q5 0 9 -10Q6 4 12 -4'],
    b:[10,'M0 -2C14 -21 1 -25 1 -5Q0 4 7 -2Q13 -13 4 -8Q7 -3 12 -5'],
    c:[9,'M7 -7C11 -15 -4 -5 2 0Q5 1 11 -5'],
    d:[11,'M7 -7C4 -15 -5 4 3 0Q7 -1 10 -20Q4 7 13 -5'],
    e:[9,'M0 -4C13 -9 3 -13 1 -6Q-1 5 11 -4'],
    f:[8,'M-2 -3C13 -21 4 -25 2 -11Q-3 14 1 9Q4 7 1 -5L10 -7'],
    g:[10,'M8 -8C3 -14 -3 1 2 0Q7 -1 8 -10C10 16 -10 10 1 5L12 -4'],
    h:[11,'M0 0Q10 -26 4 -18Q0 -15 0 0Q10 -17 8 -4Q8 2 13 -4'],
    i:[5,'M2 -9Q-1 5 7 -5|M3 -14L3 -13'],
    j:[5,'M4 -9C5 15 -9 12 -1 4L7 -4|M4 -14L4 -13'],
    l:[6,'M-1 -4C10 -19 3 -24 1 -10Q-1 6 8 -4'],
    m:[16,'M0 -9V0Q6 -18 6 0Q14 -17 13 -4Q13 3 18 -4'],
    n:[11,'M0 -9V0Q9 -18 8 -4Q8 3 13 -4'],
    o:[10,'M7 -9C2 -12 -4 1 4 0Q10 -1 7 -9Q5 -5 12 -6'],
    p:[10,'M1 -9L0 9|M1 -4Q11 -16 8 -4Q6 2 2 -1L12 -4'],
    r:[8,'M-1 -5Q5 -14 2 -7L1 0Q4 -12 10 -8'],
    s:[8,'M-2 -3L5 -10Q3 -8 6 -4Q7 1 0 0L10 -4'],
    t:[7,'M4 -15Q-3 7 9 -5|M-2 -8L9 -10'],
    u:[11,'M1 -9Q-1 10 9 -10Q6 4 13 -4'],
    v:[10,'M0 -9L3 0Q9 -6 8 -10Q7 -6 12 -6'],
    w:[15,'M0 -10Q0 8 6 -8Q7 8 14 -10L16 -6'],
    x:[9,'M-1 -8Q4 -12 6 -2L11 -4|M8 -10L0 0'],
    y:[10,'M0 -10Q1 9 8 -10C10 14 -9 13 0 5L12 -4']
  };


  const host=document.getElementById('sjDetailView');
  const id=location.pathname.split('/').pop().replace('.html','');
  const sheet=host?.querySelector('.sj-static');
  const image=sheet?.querySelector('img');
  if(!image || !window.RainIngredients?.[id] || !document.createElement('canvas').getContext('2d'))return;

  function layer(name){
    const canvas=document.createElement('canvas');
    canvas.width=canvas.height=1248;
    canvas.className=name;
    canvas.setAttribute('aria-hidden','true');
    const ctx=canvas.getContext('2d');
    ctx.scale(2.4,2.4);
    ctx.translate(260,42);
    ctx.lineCap=ctx.lineJoin='round';
    sheet.append(canvas);
    return ctx;
  }
  const transition=4100, end=5000;
  const {strokes,signAt}=study(id,transition);
  const pencil=layer('pf-pencil');
  const signature=layer('pf-signature');
  const photo=document.createElement('div');
  photo.className='pf-finished';
  sheet.prepend(photo);
  photo.append(image);
  photo.style.opacity=0;
  const palette=window.RainSpecimens && window.mountRainSpecimens?.(window.RainIngredients[id],id);
  let waiting=!!palette;
  palette?.ready.then(()=>{
    waiting=false;
    if(host.dataset.study==='running' && elapsed===transition)schedule();
  });
  palette?.paint(0,transition,end);
  let frame=0,last=0,elapsed=0,index=0,point=0,visible=false;
  function paint(ctx,s,until) {
    if(until<=point)return;
    ctx.save();
    ctx.translate(0,400*(1-s.sy));
    ctx.scale(s.sx,s.sy);
    if(s.clip){
      ctx.clip(s.clip);
      // Flush joins keep adjacent translucent pencil strokes from pooling.
      ctx.lineCap='butt';
    }
    ctx.strokeStyle=s.tone;
    ctx.globalAlpha=s.strength;
    while(point<until){
      const [x,y,pressure]=s.points[point];
      ctx.lineWidth=s.clip && s.strength===1 ? s.width : s.width*pressure;
      ctx.beginPath();ctx.moveTo(x,y);
      const to=Math.min(until,point+(s.clip?16:3));
      while(point<to){
        const [u,v]=s.points[++point];
        ctx.lineTo(u,v);
      }
      ctx.stroke();
    }
    ctx.restore();
  }
  function render(time){
    palette?.paint(time,transition,end);
    while(index<strokes.length){
      const s=strokes[index];
      if(time<s.start)break;
      const t=Math.min(1,(time-s.start)/s.duration);
      const progress=t-.105*Math.sin(2*Math.PI*t);
      paint(index<signAt?pencil:signature,s,Math.round(progress*(s.points.length-1)));
      if(t<1)break;
      point=0;index++;
    }
    // The glass develops from the stopper down, in registration with the
    // last ink pass. The name remains on the paper beside the finished bottle.
    if(time<transition)return;
    const t=Math.min(1,(time-transition)/(end-transition));
    if(t===0 || t===1){
      photo.style.opacity=t;
      pencil.canvas.style.opacity=1-t;
      photo.style.maskImage=pencil.canvas.style.maskImage='';
    } else {
      const y=(t*t*(3-2*t))*145-22;
      photo.style.opacity=pencil.canvas.style.opacity=1;
      photo.style.maskImage=`linear-gradient(black ${y-22}%,transparent ${y+22}%)`;
      pencil.canvas.style.maskImage=`linear-gradient(transparent ${y-22}%,black ${y+22}%)`;
    }
  }
  // Stop the clock out of view. Slow image loads hold the completed pencil
  // drawing rather than revealing an empty square.
  function tick(now){
    if(last)elapsed+=now-last;
    last=now;
    if(elapsed>=transition && (!image.complete || waiting)){
      elapsed=transition;
      render(elapsed);
      if(!image.complete){
        image.addEventListener('load',schedule,{once:true});
        image.addEventListener('error',finish,{once:true});
      }
      return;
    }
    if(elapsed>=end || (elapsed>=transition && !image.naturalWidth))return finish();
    render(elapsed);
    frame=requestAnimationFrame(tick);
  }
  function schedule(){
    cancelAnimationFrame(frame);
    last=0;
    if(visible && !document.hidden)frame=requestAnimationFrame(tick);
  }
  function finish(){
    cancelAnimationFrame(frame);
    observer.disconnect();
    document.removeEventListener('visibilitychange',schedule);
    quiet.removeEventListener('change',finish);
    image.removeEventListener('load',schedule);
    image.removeEventListener('error',finish);
    const ready=image.naturalWidth>0 || !image.complete;
    render(ready?end:transition);
    if(waiting || !ready)palette?.ready.then(()=>palette.paint(end,transition,end));
    if(ready)pencil.canvas.remove();
    host.dataset.study=ready?'photo':'sketch';
  }
  const observer=new IntersectionObserver(([entry])=>{
    visible=entry.intersectionRatio>=.28;
    schedule();
  },{threshold:.28});
  if(quiet.matches)finish();
  else {
    host.dataset.study='running';
    document.addEventListener('visibilitychange',schedule);
    quiet.addEventListener('change',finish);
    // The specimens can be visible above the bottle on a phone.
    observer.observe(palette ? host.closest('.sj-product-hero') : sheet);
  }
})();
