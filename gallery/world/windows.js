// Seven kaleidoscopes with mirrored quadrants around a single axis.
// The distance from the centre to the inner bezel stays fixed through each cut.
function paintWindow(p,i){
  const {PI,palette}=Glass;
  const {c,group,radial,halves,grad,sun,draw,oval,jewel,gold,glow,leaf}=p;
  const [ink,shade,hue,light]=i===1?['#3a141c','#a43a12','#ed842e','#ffda8d']:palette[i];
  const brass='#d49755',silk='#ffeabd';
  const spokes=[16,12,24,12,12,12,16][i];
  const glass=grad(0,-172,0,-353,ink,shade,hue,shade,ink);
  const rim=grad(0,-219,0,-480,shade,ink,shade,ink);
  const metal=grad(-19,-211,24,-372,'#966233','#e4a65e','#ffebba','#985a36','#f4bb65');
  // Alternating panes scatter light towards the centre.
  radial(spokes*4,n=>{
    const width=Math.tan(PI/(spokes*4))*1230;
    draw([0,-140,-width,-1230,width,-1230],n%2?ink+'42':'#ffecac1f');
    draw([0,-179,0,-690],null,'#ffe09736',.72);
  });
  // Join the neighbouring panes with one continuous fold. Its alternating
  // facets inherit the local colour, leaving space between the engravings.
  radial(spokes,n=>{
    const angle=PI/spokes;
    const tip=[344,369,339,397,352,415,411][i];
    const span=tip*Math.tan(angle);
    const end=tip+(n%2?80:137);
    halves(()=>{
      draw([0,-192,span,-tip,0,-end,0,-192],n%2?shade+'4a':ink+'59',brass+'87',.81);
      draw([0,-219,span,-tip,0,-tip-36],n%2?hue+'23':shade+'34');
      draw([span,-tip,span*1.7,-end-126,0,-end],ink+'48',brass+'91',.94);
      draw([span,-tip,span*1.44,-end-83,0,-end],null,brass+'7e',.91);
      draw([0,-end,span*.6,-end-39,0,-end-137],shade+'33',brass+'6a',1.04);
    });
  },PI/spokes);
  // The axes and the two diagonals carry different cuts of glass. The set
  // gets reflected as a whole, rather than repeating one stamp at every angle.
  const layout=[
    [0,1,2,3,4], [0,5,3,6], [0,7,0,8,0,7,9], [0,2,10,1],
    [0,10,8,5], [0,3,11,2], [0,8,6,10,11]
  ][i];
  function lyrePanel(step){
    // Restrained warm amber: each arch shares a soundboard with its neighbour.
    const copper=grad(-38,-218,63,-480,'#68211a','#ae4318','#eb8731','#89331a','#481623');
    const gilt=grad(0,-209,0,-477,'#bb7136','#ffecaa','#d78432','#fff0b7','#b6682b');
    if(step===3){
      halves(()=>{
        draw('M0 -209 C87 -215 19 -314 82 -354 Q116 -384 75 -424 C38 -449 2 -403 26 -380 C52 -361 66 -395 49 -399 Q42 -400 41 -391 C18 -420 91 -436 78 -381 C33 -334 59 -288 0 -257Z',copper,gilt,1.86);
        draw('M0 -228 C57 -236 33 -303 65 -339 Q120 -417 62 -417 C19 -420 34 -367 56 -391',null,gilt,1.55);
        draw('M0 -251 C54 -282 35 -344 69 -365 C40 -363 14 -344 0 -357',ink,gilt,1.17);
        for(let j=0;j<5;j++){
          const x=5+j*8;
          draw([x,-268-j*12,x,-353],null,'#ffda90',.97);
        }
        draw('M0 -423 Q54 -466 109 -438 L69 -558 L0 -641',copper,gilt,1.27);
        draw('M0 -451 Q83 -517 26 -523 C-7 -531 18 -475 21 -507',null,gilt,1.57);
      });
      jewel(0,-407,8,23,'#ffc564',gilt);
    }else if(step===1){
      halves(()=>{
        draw('M0 -205 C61 -213 21 -327 76 -349 Q37 -367 0 -421Z',copper,gilt,1.28);
        draw('M0 -222 Q28 -249 35 -289 Q37 -314 0 -362',ink,gilt,1.47);
        for(let j=0;j<4;j++){
          const x=j*7+4;
          draw([x,-237-2*x,x,-349+x*1.5],null,'#ffcf89',1.07);
        }
        draw('M0 -381 Q77 -405 98 -593 Q31 -570 0 -465Z',ink,gilt,1.5);
      });
      jewel(0,-373,8,21,'#ffc265',gilt);
    }else{
      halves(()=>{
        draw('M0 -208 Q74 -282 0 -379 Q20 -301 0 -208',ink,gilt,1.83);
        draw('M0 -228 Q41 -270 29 -304 Q3 -345 11 -278 C23 -259 29 -281 20 -290',copper,gilt,1.25);
        draw('M0 -364 C82 -495 143 -341 75 -344 C45 -344 60 -386 80 -369 Q67 -375 69 -364 Q96 -353 81 -391 Q57 -409 0 -338Z',copper,gilt,1.5);
        draw('M0 -398 L71 -489 L0 -640Z',rim,gilt,1.6);
        draw('M0 -416 L45 -486 L0 -548',null,gilt,1.6);
      });
      jewel(0,-293,7,21,'#ffb858',gilt);jewel(0,-476,13,31,shade,gilt);
    }
  }
  function inset(kind){
    const enamel=grad(-34,-243,30,-357,ink,shade,hue,shade,ink);
    const cartouche=(d,f=glass)=>{draw(d,f,ink,3.6);draw(d,null,metal,1.46)};
    // Individual fluted and foliated units have a common angular footprint.
    c.scale(16/spokes,1);
    if(kind===1){
      halves(()=>{
        cartouche('M0 -215 C37 -234 22 -286 48 -311 C70 -343 4 -370 24 -318 Q55 -273 0 -240Z',rim);
        draw('M2 -226 C23 -253 31 -342 44 -325 C60 -304 19 -312 13 -275',null,silk,1.1);
        draw('M0 -313 Q10 -392 76 -457 Q62 -363 0 -313',enamel,metal,1.28);
        leaf(14,-338,59,-417,12,ink,metal);
      });
      jewel(0,-286,12,38,hue,metal);
    }else if(kind===2){
      // Inset rosette and tiny enamel beads.
      cartouche('M0 -205 Q-77 -267 0 -350 Q77 -267 0 -205',ink);
      group(()=>{
        radial(7,()=>draw('M0 -3 C-26 -39 -6 -52 5 -44 C23 -32 12 -12 0 -3',enamel,metal,1.55));
        radial(7,()=>leaf(0,-5,0,-31,11,shade,silk),.45);
        oval(0,0,8,8,light,gold,1.2);
      },0,-273,.83);
      for(let j=0;j<4;j++)oval(0,-342-j*16,5-j*.65,5-j*.65,shade,metal,1.3);
      halves(()=>draw('M0 -402 C15 -384 85 -393 56 -344 Q24 -325 33 -359 Q44 -373 46 -355',null,metal,1.8));
    }else if(kind===3){
      cartouche('M0 -206 L42 -270 L0 -317 L-42 -270Z',rim);
      halves(()=>{
        draw([0,-214,32,-270,0,-306,14,-270,0,-214],light+'95',brass,.86);
        draw('M0 -317 C59 -291 97 -410 0 -436 L37 -376Z',glass,metal,1.5);
        draw('M0 -314 Q49 -344 30 -386',null,metal,1.72);
      });
      jewel(0,-269,9,24,light);jewel(0,-409,6,24,hue);
    }else if(kind===4){
      // A heart's broken filament travels through the lateral pair.
      halves(()=>{
        cartouche('M0 -233 C56 -255 57 -374 0 -341 C-5 -324 23 -311 23 -333 Q11 -336 17 -313 Q24 -268 0 -253',enamel);
        draw('M0 -373 Q56 -398 79 -542 L0 -481Z',rim,metal,1.49);
        draw('M0 -417 L44 -475 L0 -454',null,silk,1);
      });

      jewel(0,-407,8,17,light);
    }else if(kind===5){
      // A spiral shell built from graduated pearls.
      halves(()=>draw('M0 -223 Q57 -251 54 -347 C43 -396 0 -349 42 -334',rim,metal,1.47));
      for(let j=0;j<10;j++){
        const y=-240-j*14;
        oval(0,y,4+8*Math.sin(PI*j/10),7,enamel,metal,1);
      }
      halves(()=>{
        for(let j=0;j<5;j++)draw([10+j*4,-274,29+j*5,-304,45+j*7,-435-j*21],null,metal,1.24);
      });
    }else if(kind===6){
      cartouche('M0 -183 C-72 -277 70 -267 17 -303 C-37 -322 -49 -221 5 -239 C-9 -252 -31 -261 -18 -292 Q0 -318 44 -323 C52 -220 -27 -280 0 -183',glass);
      halves(()=>{
        draw('M0 -316 C-1 -367 56 -326 63 -403 Q41 -420 0 -472Z',rim,metal,1.5);
        for(let j=0;j<4;j++)draw([8+j*7,-345-j*4,8+j*7,-443+j*11],null,silk,.81);
      });
      oval(0,-307,8,8,light,metal);
    }else if(kind===7){
      cartouche('M0 -211 L40 -268 L0 -355 L-40 -268Z',ink);
      for(let j=0;j<3;j++)draw([0,-231-j*15,26-j*6,-265,0,-306-j*16,-26+j*6,-265,0,-231-j*15],null,silk,1.25);
      jewel(0,-266,11,24,hue);
      draw([0,-353,-56,-432,0,-609,56,-432],enamel,metal,1.37);
    }else if(kind===8){
      halves(()=>{
        draw('M0 -211 C46 -204 14 -269 41 -282 C58 -301 16 -373 0 -341Z',enamel,metal,1.55);
        draw('M0 -232 Q8 -264 34 -296 L0 -329',null,silk,1.41);
      });
      for(let j=0;j<3;j++)oval(0,-268,18-5*j,27-7*j,j%2?shade:ink,metal,1.21);
      oval(0,-268,4,7,light);
      jewel(0,-348,9,37,shade);
    }else if(kind===9){
      halves(()=>{
        for(let j=0;j<6;j++)draw('M0 '+(-233-j*19)+' Q22 '+(-268-j*19)+' 49 '+(-244-j*24),null,metal,2.8);
      });
      oval(0,-287,24,24,glass,metal,1.9);
      jewel(0,-288,12,21,light);
    }else if(kind===10){
      halves(()=>{
        for(let j=0;j<6;j++)leaf(0,-223-j*22,39+j*3,-279-j*24,20,j%2?ink:enamel,metal,1.19);
        draw('M0 -381 Q53 -406 67 -520 Q-3 -482 0 -381',shade,metal,1.19);
      });
      jewel(0,-353,10,38,light);
    }else{
      cartouche('M0 -213 L-38 -269 L-29 -311 L0 -362 L29 -311 L38 -269Z',enamel);
      halves(()=>{
        draw('M0 -231 L31 -277 L0 -293 L28 -311 L0 -348Z',ink,metal,1.4);
        draw('M0 -377 L58 -327 L0 -485',rim,metal,1.76);
      });
      jewel(0,-293,8,13,light);
    }
  }
  // The shared register is only the centre. Every outer silhouette has its
  // own number of reflections and its own geometry.
  radial(spokes,n=>{
    const sector=n%(spokes/2);
    const step=Math.min(sector,spokes/2-sector);
    const cut=layout[step];
    if(i===1&&step!==0){lyrePanel(step);return}
    if(cut){inset(cut);return}
    if(i>=5)c.scale(.855,1);
    if(i===0){
      // Ruby arabesques surround a pair of heart-shaped lobes.
    group(()=>{
      // A pair of interlocking arches. Their shared tips form the outer star.
      halves(()=>{
        draw('M0 -271 Q42 -298 62 -365 Q42 -424 0 -479 Q-3 -362 0 -271',rim,metal,1.25);
        draw('M0 -460 Q47 -395 52 -365 Q43 -329 0 -291',null,metal,1.15);
        draw('M0 -437 L40 -366 L0 -303 L10 -368Z',ink+'b0',brass,.87);
        draw('M0 -321 C59 -376 9 -413 13 -379 Q18 -368 22 -377',null,metal,1.15);
        draw('M0 -453 Q84 -503 110 -611 Q52 -700 0 -739',ink+'95',metal,1.5);
        draw('M0 -476 Q80 -533 93 -609 L0 -696',null,brass,.97);
        draw('M0 -470 C99 -550 18 -620 15 -549 C17 -517 54 -536 31 -545',null,brass,1.72);
      });
      jewel(0,-368,7,33,shade,brass);
      jewel(0,-465,5,11,light,metal);
    },0,0,1,PI/spokes);

      halves(()=>{
        draw('M0 -188 C4 -216 54 -241 45 -278 Q38 -302 0 -343 Q10 -275 0 -188',glass,metal,1.7);
        draw('M0 -205 C0 -222 46 -247 39 -277 Q35 -293 0 -331',null,silk,.73);
        draw('M0 -228 C8 -253 53 -287 0 -299 Q19 -280 0 -228',shade+'cd',metal,.91);
        draw('M0 -220 C14 -242 47 -244 44 -270',null,silk,.78);
        draw('M0 -313 Q10 -309 13 -290',null,metal,1.2);
        oval(9,-300,1.65,1.65,silk);
      });
      jewel(0,-327,3,8,light,metal);

      halves(()=>draw('M0 -239 C-3 -250 -32 -264 -21 -277 Q-10 -288 0 -274',ink,metal,1.5));
      jewel(0,-258,4,9,light);
    }else if(i===1){
      // Amber organ pipes, harp strings and round volutes.
      halves(()=>{
        draw('M0 -190 L52 -231 L72 -360 Q49 -388 0 -450Z',glass,metal,2);
        draw('M0 -207 L45 -236 L53 -301 Q49 -358 0 -335Z',ink,metal,1.4);
        draw('M0 -217 L34 -240 L41 -298 Q38 -332 0 -323',shade,metal,.9);
        for(let j=1;j<6;j++){
          const x=6*j;
          draw([x,-228-x*.62,x,-322+x*.15],null,silk,.95);
          oval(x,-322+x*.15,1.4,2,silk);
        }
        draw('M0 -435 C89 -355 50 -305 13 -344 Q-1 -374 24 -374 Q41 -373 31 -354 Q20 -349 19 -360',ink,metal,1.9);
        draw('M0 -438 Q39 -485 107 -500 L128 -647 Q61 -678 0 -725Z',rim,metal,1.6);
        for(let j=0;j<5;j++)draw([13*j,-448-10*j,17*j,-681+12*j],null,brass,.9);
        draw('M0 -403 Q13 -391 42 -388',null,brass,1.5);
      });
      jewel(0,-300,6,19,light);
      jewel(0,-446,8,23,hue);
    }else if(i===2){
      // Sunburst cut like a double star, alternating long and short tips.
      const end=n%2?334:421;
      draw([0,-201,-30,-248,0,-end,30,-248,0,-201],glass,metal,1.7);
      draw([0,-218,-21,-250,0,-end+30,19,-249,0,-218],shade,metal,.9);
      draw([0,-222,0,-end+32,-20,-250],light+'88');
      jewel(0,-264,7,24,silk,brass);
      group(()=>{
        draw([0,-289,38,-377,0,-608,-38,-377,0,-289],rim,metal,1.4);
        draw([0,-315,23,-378,0,-519,-23,-378,0,-315],ink,metal,1.25);
        draw([0,-345,0,-513,-20,-378],shade+'90');
        jewel(0,-378,6,31,light);
      },0,0,1,PI/spokes);
    }else if(i===3){
      // The two sides of each frond share a stem.
      halves(()=>{
        draw('M0 -190 C106 -235 79 -347 0 -419 Q17 -306 0 -190',glass,metal,1.6);
        draw('M0 -213 C90 -246 69 -330 0 -397',null,silk,.82);
        for(let j=0;j<6;j++){
          const X=34+24*Math.sin(j*.65);
          leaf(1,-225-24*j,X,-274-21*j,20-j,ink+'c9',metal,1.1);
        }
        draw('M0 -442 C119 -316 143 -481 53 -494 C-2 -503 25 -440 56 -454 Q76 -467 58 -475',rim,metal,1.9);
        draw('M0 -700 Q160 -545 0 -502Z',rim,metal,1.5);
        for(let j=0;j<5;j++)leaf(0,-515-j*24,63-j*6,-560-24*j,18,ink,brass);
      });
      jewel(0,-372,5,25,light);
    }else if(i===4){
      // A single curled wave, repeated with rotational symmetry.
      draw('M-44 -193 C156 -279 52 -401 -28 -346 C-81 -309 -22 -238 10 -284 Q22 -311 -7 -310 C11 -303 -32 -282 -29 -309 C-25 -359 102 -296 -44 -193',glass,metal,2);
      for(let j=0;j<4;j++)group(()=>draw('M-26 -205 C121 -285 45 -369 -9 -344 Q-61 -319 -18 -286',null,j%2?silk:metal,1.26),0,-7*j,1-.047*j);
      for(let j=0;j<6;j++)oval(-46+5*j,-235-15*j,6-.65*j,6-.65*j,shade,silk,.9);
      group(()=>{
        draw('M-62 -312 C162 -405 41 -590 -51 -487 C-98 -405 53 -368 16 -461 Q6 -481 -18 -451 Q-2 -452 -7 -436 Q-48 -423 -33 -470 C14 -534 105 -401 -62 -312',rim,metal,1.8);
        for(let j=0;j<5;j++)draw('M'+(-94+j*9)+' -631 Q107 -530 '+(-47+j*12)+' -538',null,brass,.9);
      },0,0,1,PI/spokes);
    }else if(i===5){
      // Folded cobalt stationery with a rose seal at every corner.
      halves(()=>{
        draw('M0 -186 L75 -248 L87 -369 L0 -410Z',glass,metal,1.6);
        draw('M0 -227 L75 -248 L0 -315 L87 -369 L0 -394Z',ink,metal,1.24);
        draw('M0 -305 L75 -255 L0 -237Z',shade,metal,1.12);
        draw('M0 -403 L112 -468 L0 -613 L0 -522 L78 -470Z',rim,metal,1.72);
        draw('M0 -519 L64 -473 L0 -446',shade,brass,1.3);
      });
      group(()=>{
        for(let j=0;j<2;j++)radial(5,()=>draw('M0 0 C-67 -16 -35 -89 7 -59 Q42 -27 0 0',j?shade:ink,metal,1.51),.59*j);
        radial(5,()=>draw('M0 0 C-42 -17 -12 -51 13 -23 Q31 -5 0 0',hue,metal,1.36),.44);
        jewel(0,0,6,12,light);
      },0,-300,.84);
      jewel(0,-479,12,22,light);
    }else{
      // Long peacock barbs with an inset eye.
      halves(()=>{
        draw('M0 -165 C84 -211 94 -330 0 -421Z',glass,metal,1.7);
        for(let j=0;j<9;j++)draw([0,-202-j*10,32+j*4,-236-j*11,55+j*2,-274-j*9],null,j%2?metal:silk,1.15);
        draw('M0 -378 Q147 -466 0 -665Z',rim,metal,1.5);
        draw('M0 -414 Q118 -489 0 -622',null,brass,1.15);
      });
      for(const [r,color] of [[56,ink],[47,shade],[37,light],[31,hue],[22,ink],[10,gold]])oval(0,-316,r,r*1.23,color,metal,1.33);
      jewel(0,-316,5,9,light);
      oval(0,-496,23,47,ink,metal,1.72);jewel(0,-496,9,23,hue,metal);
    }
  });
  // Each small inner border has a different rhythm of stone, line and void.
  for(const r of [171,177,211,216])oval(0,0,r,r,null,metal,r===216?1.7:.78);
  radial(spokes*6,()=>oval(0,-213.5,1,1,silk));
  radial([24,18,48,24,18,16,28][i],n=>{
    if(i===0){
      if(n%2)jewel(0,-194,9,17,ink,metal);
      else halves(()=>draw('M0 -176 Q-25 -197 -11 -204 Q-4 -208 0 -200',ink,silk,1.1));
    }else if(i===1){
      halves(()=>draw('M0 -206 L22 -196 L23 -175 L0 -188',ink,metal,1.44));
      jewel(0,-194,4,11,light);
    }else if(i===2){
      draw([0,-211,11,-179,-11,-179,0,-211],n%2?ink:hue,metal,.9);
    }else if(i===3){
      halves(()=>leaf(0,-178,18,-202,13,ink,metal,1.3));
    }else if(i===4){
      draw('M-31 -185 C-14 -176 -3 -224 13 -200 Q20 -184 5 -187 Q-3 -192 3 -196 Q-1 -181 -31 -185',ink,silk,1.1);
      oval(23,-194,4,4,light);
    }else if(i===5){
      draw([0,-207,32,-187,0,-178,-32,-187,0,-207],ink,metal,1.1);
      jewel(0,-192,6,9,hue);
    }else{
      oval(0,-193,13,17,ink,metal,1.4);oval(0,-193,7,11,hue,metal,1);oval(0,-193,3,6,light);
    }
  });
  oval(0,0,169,169,sun(0,-20,206,shade,ink,ink),gold,3.4);
  oval(0,0,163,163,null,silk,.85);
  radial(96,n=>{
    draw([0,-161,0,n%4?-158:-152],null,gold,n%4?.77:1.5);
    if(n%12===0)jewel(0,-161,3,7,light);
  });
  glow(0,-12,139,142,hue,.28);
}
