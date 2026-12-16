// Goldwork uses the Rain Journal's weight, foil stops, companion and travelling
// highlight. Each path is measured once to draw the actual tip of the thread.
function createThreads(canvas){
  const {ease,pen}=Glass;
  const {c,grad,group,draw,oval}=pen(canvas);
  const paths=new Map();
  const measure=document.createElementNS('http://www.w3.org/2000/svg','path');
  return function weave(i,time,alpha){
    if(alpha<=0||time<=.26)return;
    const wire=grad(-174,-166,169,64,'#977132',[.24,'#e0bb64'],[.46,'#a47527'],[.65,'#e5be66'],[.87,'#916024'],'#cc9745');
    const finish=ease(time,2.03,2.98);
    const stroke=(d,delay=0,weight=1.1,duration=1.58)=>{
      const q=ease(time,.26+delay,.26+delay+duration);
      if(!q)return;
      if(!paths.has(d)){
        measure.setAttribute('d',d);
        paths.set(d,{path:new Path2D(d),length:measure.getTotalLength()});
      }
      const {path,length}=paths.get(d);
      const l=q*length;
      c.save();
      if(q<1)c.setLineDash([l,2*length]);
      if(weight>=1.1)draw(path,null,'#bd852728',weight+1.44);
      draw(path,null,wire,weight);
      // A short sheen continues along the settled thread on the Journal's 8s cycle.
      if(time>3.1 && weight>=.84){
        const phase=(time-3.1)/8+delay*.77;
        c.save();
        c.globalAlpha*=.89*ease(time,3.1,4.3);
        c.setLineDash([39,334]);c.lineDashOffset=-373*phase;
        draw(path,null,'#fff0ad',weight+.48);
        c.setLineDash([6,367]);c.lineDashOffset=-373*phase-15;
        draw(path,null,'#fffde9',weight+.7);
        c.restore();
      }
      const lead=ease(time,.49+delay,2.47+delay);
      if(lead>0&&lead<1){
        c.setLineDash([length*.093,length*2]);c.lineDashOffset=length*(.093-lead*1.093);
        draw(path,null,'#fff1b7',weight+.47);
      }
      c.restore();
      if(q<1&&weight>1.1){
        measure.setAttribute('d',d);
        const z=measure.getPointAtLength(l);
        oval(z.x,z.y,1.72,1.72,'#b78435');
      }
    };
    function rose(x,y,k){
      group(()=>{
        for(let n=0;n<5;n++)group(()=>{
          stroke('M0 -8 C-37 -19 -38 -47 -17 -52 C9 -58 25 -30 16 -12 Q2 4 0 -8',.43,.98);
          stroke('M-16 -20 C-33 -55 20 -48 9 -22',.66,.62);
        },0,0,1,1.25664*n);
        stroke('M-9 20 C-36 -15 16 -36 23 -9 C32 18 -14 24 -11 -2 Q-7 -17 6 -9 Q16 0 3 6',.58,1.35);
      },x,y,k,.2);
    }
    for(const sign of [-1,1])group(()=>{
      c.scale(sign,1);
      if(i===0){
        stroke('M0 133 C42 88 191 20 200 -87 C208 -187 72 -229 0 -102',0,1.44);
        stroke('M0 137 C62 75 201 26 206 -87 C210 -207 62 -225 0 -95',.064,.78);
        stroke('M50 -152 C150 -249 252 -73 150 -44 C78 -23 78 -121 128 -127 C163 -131 176 -91 149 -80 C126 -71 113 -98 131 -101',.21,1.19);
        stroke('M41 77 C124 15 151 52 185 -41 Q158 -15 132 -10 Q161 7 194 -10',.48,.9);
        stroke('M48 -24 H91 L105 -38 L123 -1 L139 -59 L152 -24 H217',.71,1.23,1.01);
      }else if(i===1){
        stroke('M28 123 C233 102 127 -42 194 -139 C232 -201 143 -219 110 -164 C87 -123 148 -105 155 -143 Q155 -168 134 -151',0,1.34);
        stroke('M26 128 C242 107 134 -40 199 -137 C246 -213 109 -230 113 -143',.065,.86);
        stroke('M47 91 C210 76 99 -88 151 -120 Q181 -139 172 -170 Q134 -229 99 -161',.16,1.22);
        stroke('M0 -106 C45 -96 121 -123 161 -111 M0 -101 Q79 -99 158 -106',.41);
        for(let n=0;n<6;n++){
          const x=87+n*9;stroke('M'+x+' -106 Q'+(x-5)+' -10 '+x+' '+(83-n*n*1.81),.44+n*.083,.84,1.06);
        }
      }else if(i===2){
        stroke('M0 -187 A154 154 0 0 1 0 121',0,1.45);
        stroke('M0 -193 A160 160 0 0 1 0 127',.07,.78);
        for(let j=0;j<8;j++)group(()=>{
          stroke('M-26 -157 Q-6 -169 0 -210 Q4 -170 26 -157 Q3 -124 -26 -157',.13+.072*j,1.06,1.14);
          stroke('M-12 -156 Q-1 -171 0 -185 Q6 -170 12 -156 Q0 -138 -12 -156',.24+.072*j,.7,1.14);
        },0,-33,1,.19+j*.35);
        stroke('M68 45 C98 65 146 -7 210 22 M64 52 C122 61 154 -4 218 35 M63 65 Q110 78 145 50 T215 53',.62,.84);
      }else if(i===3){
        stroke('M28 136 C203 76 86 -93 161 -179 C202 -224 232 -148 197 -135 Q170 -126 175 -150 Q180 -165 192 -152',0,1.43);
        stroke('M25 129 C184 77 97 -91 154 -181',.13,.81);
        for(let n=0;n<6;n++){
          const x=[99,124,134,135,135,139][n];
          group(()=>{
            stroke('M0 0 C16 -50 59 -24 78 -86 Q82 -8 0 0 M0 0 Q47 -19 70 -64',.14+n*.1,1.18,1.16);
            stroke('M14 -7 Q28 -25 49 -31 M23 -11 Q45 -11 62 -33',.44+n*.093,.73,1.06);
          },x,88-38*n,.93-.03*n,.19-.044*n);
        }
        stroke('M128 20 C121 -23 67 -45 104 -132 Q128 -67 128 20',.38);
      }else if(i===4){
        stroke('M7 91 C120 191 237 3 196 -91 C167 -156 69 -131 101 -68 C120 -31 174 -77 141 -91 Q121 -97 123 -81',0,1.55);
        stroke('M0 82 C146 182 244 -14 188 -101 C145 -166 52 -96 112 -50',.08,.79);
        for(let n=0;n<5;n++)group(()=>{
          stroke('M56 26 C136 121 224 -64 157 -104 C182 -45 106 1 88 -30',.22+n*.09,.87,1.3);
        },-4*n,13*n,1-.047*n);
        stroke('M76 -137 C119 -219 194 -127 209 -174 C211 -147 190 -134 159 -146 Q106 -174 76 -137',.43,1.09);
        for(let n=0;n<4;n++)group(()=>stroke('M0 0 a6 6 0 1 1 1 0',.55,.91),207-n*12,28+n*21,1-.12*n);
      }else if(i===5){
        stroke('M0 -238 L192 -95 V85 H0 M192 -95 L34 -8',.01,1.36);
        stroke('M0 -229 L185 -91 V78 H0 M185 -89 L51 -16 M183 78 L80 -29',.13,.89);
        stroke('M78 102 C133 46 206 115 205 7 C204 -39 159 -24 172 4 Q190 23 194 1',.28,1.14);
        rose(139,-121,.97);rose(136,61,.55);
      }else if(i===6){
        stroke('M12 133 C218 57 215 -136 0 -230 C78 -184 235 -47 72 96',0,1.38);
        stroke('M73 -192 C188 -108 261 9 80 106',.11,.81);
        for(let j=0;j<9;j++)group(()=>{
          stroke('M0 0 Q61 -23 99 -112 Q78 -26 0 0',.22+j*.069,.94,1.12);
        },89-2*j,105-j*18,1,j*.034);
        group(()=>{
          stroke('M0 -77 C98 -24 38 38 0 48 C-46 27 -76 -29 0 -77',.26,1.32);
          stroke('M0 -60 C57 -7 30 21 0 31 C-31 20 -45 -22 0 -60 M0 -33 C29 -8 14 0 0 7 C-17 -4 -18 -23 0 -33',.56,.95);
        },138,-102,.8,-.51);
      }else{
        // The collector's eye spans the bottle, with one open orbit on either side.
        stroke('M0 -161 C96 -170 157 -88 218 -39 C149 7 114 90 0 90',0,1.43);
        stroke('M0 -169 C108 -172 156 -94 215 -49 M215 -31 C149 19 109 100 0 99',.12,.82);
        stroke('M0 -189 C86 -189 151 -124 151 -40 C151 42 97 112 0 112',.17,1.16);
        stroke('M0 -182 C96 -182 143 -106 143 -40 S97 106 0 106',.32,.75);
        stroke('M14 -231 C137 -213 182 -124 178 -79 Q170 -56 148 -75 Q143 -90 155 -95 Q166 -99 163 -86',.36,1.01);
        stroke('M28 133 C84 118 119 66 156 79 Q198 99 163 121 Q144 126 142 106 Q143 93 156 99',.54,1.03);
        for(let j=0;j<5;j++)group(()=>{
          stroke('M-10 -122 Q0 -132 0 -144 Q3 -130 10 -122 Q0 -103 -10 -122',.66+.046*j,.97,.92);
        },0,-38,1,.95+j*.31);
      }
    },0,0,1,0,alpha*(.96-.2*finish));
  };
}
