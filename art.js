/* 角色立繪與場景，全部用程式畫成 SVG */
let uid = 0;
const LOOK = {
  rin:{hair:['#2a2330','#17131c','#5b4b63'],eye:['#c9253d','#6d0f20'],brow:'#2a2330',skin:['#fde7dc','#efbfae'],
    tips:[[238,232],[266,246],[297,240],[328,247],[360,233]],side:372,back:'long',top:'#f7f3ee',coat:'#4a2a38',coat2:'#35202a'},
  mio:{hair:['#f3f4f8','#c3cbdc','#ffffff'],eye:['#4f9fdc','#1f4f8c'],brow:'#a9b2c6',skin:['#ffeee6','#f1c6b8'],
    tips:[[232,226],[254,244],[284,236],[316,248],[346,238],[368,226]],side:322,back:'short',top:'#ffffff',coat:'#a9d0ea',coat2:'#86b4d6'},
  akane:{hair:['#d9412e','#9c2420','#ff8a63'],eye:['#f0a226','#9a4a10'],brow:'#a32c22',skin:['#fce0cf','#e9b196'],
    tips:[[228,218],[250,240],[272,226],[304,246],[330,226],[366,232]],side:318,back:'pony',top:'#fbf6ef',coat:'#d02f2c',coat2:'#a11f24'},
  tsumugi:{hair:['#8a5a3c','#5e3a28','#c08a5e'],eye:['#5fa45a','#275a35'],brow:'#6b4530',skin:['#fde6d8','#edbda5'],
    tips:[[236,234],[262,244],[290,246],[318,246],[344,243],[366,232]],side:300,back:'braid',top:'#fdf8ee',coat:'#5d7a58',coat2:'#456045'},
  reina:{hair:['#f1c75b','#c48f2c','#fff0a8'],eye:['#9a62c8','#4c2478'],brow:'#b58527',skin:['#feeadf','#f0c1ae'],
    tips:[[230,222],[252,242],[300,214],[346,242],[370,222]],side:316,back:'drill',top:'#ffffff',coat:'#3b3550',coat2:'#292439'},
  ruri:{hair:['#3fb5ae','#1f7f82','#9be6da'],eye:['#f2cb3a','#a5700f'],brow:'#1f7f82',skin:['#fdeae0','#ecc1b0'],
    tips:[[226,232],[258,250],[286,236],[312,252],[338,236],[370,244]],side:334,back:'short',top:'#3a4654',coat:'#f5f4f1',coat2:'#d5d6da'},
  yako:{hair:['#8d6cb8','#5d4288','#c9aee6'],eye:['#d77fc4','#7c3480'],brow:'#6a4d95',skin:['#fcebe6','#e8bfc0'],
    tips:[[240,236],[262,248],[290,228],[334,250],[366,236]],side:360,back:'low',top:'#efe6f2',coat:'#4b2c66',coat2:'#36204c'}
};
const sway = (x1,y1,x2,y2,w,b=0) => { // 一束頭髮
  const mx=(x1+x2)/2+b,my=(y1+y2)/2;
  return `M${x1-w/2},${y1} Q${mx-w*.75},${my} ${x2},${y2} Q${mx+w*.8},${my} ${x1+w/2},${y1}Z`;
};
function drill(x,dir,h,u){ // 捲捲馬尾
  let s='';
  for(let i=5;i>=0;i--){const w=62-i*7,y=205+i*54,cx=x+dir*(i*3);
    s+=`<path d="M${cx-w},${y} Q${cx-w-8},${y+46} ${cx-w*.3},${y+72} Q${cx+w*.7},${y+82} ${cx+w},${y+22} Q${cx+w*.8},${y-22} ${cx},${y-20} Q${cx-w*.8},${y-22} ${cx-w},${y}Z" fill="url(#h${u})"/>
    <path d="M${cx-w+4},${y+26} Q${cx-w*.2},${y+62} ${cx+w-3},${y+22} Q${cx+w*.6},${y+76} ${cx-w*.3},${y+70} Q${cx-w+2},${y+56} ${cx-w+4},${y+26}Z" fill="${h[1]}" opacity=".6"/>
    <path d="M${cx-w*.55},${y+6} Q${cx-w*.2},${y+28} ${cx+w*.35},${y+14}" stroke="${h[2]}" stroke-width="5" fill="none" stroke-linecap="round" opacity=".7"/>`;}
  return s;
}
function backHair(id,L,u){
  const h=L.hair,f=`url(#h${u})`;
  if(L.back==='long')return `<path d="M202,220 C190,90 410,90 398,220 C408,380 446,560 424,742 Q408,716 396,756 Q372,722 352,764 L248,764 Q228,722 204,756 Q192,716 176,742 C154,560 192,380 202,220Z" fill="${h[1]}"/><path d="M196,330 C184,480 172,600 186,700 M404,330 C416,480 428,600 414,700" stroke="${h[2]}" stroke-width="4" fill="none" opacity=".35"/>`;
  if(L.back==='short')return `<path d="M200,220 C186,86 414,86 400,220 C410,290 408,340 386,372 Q374,352 364,376 L236,376 Q226,352 214,372 C192,340 190,290 200,220Z" fill="${h[1]}"/>`;
  if(L.back==='pony')return `<path d="M206,220 C200,96 400,96 394,220 L380,330 L220,330Z" fill="${h[1]}"/>
    <path d="M330,92 C400,20 520,70 512,220 C508,330 540,420 500,530 Q496,480 474,470 Q480,520 452,548 C466,430 436,330 440,240 C440,170 400,130 340,130Z" fill="${f}"/>
    <path d="M440,120 C486,190 458,330 486,450 M404,96 C452,130 462,210 456,300" stroke="${h[1]}" stroke-width="6" fill="none" opacity=".6"/><path d="M462,110 C500,170 492,250 494,310" stroke="${h[2]}" stroke-width="7" fill="none" opacity=".6" stroke-linecap="round"/>`;
  if(L.back==='drill')return `<path d="M204,220 C194,92 406,92 396,220 L382,336 L218,336Z" fill="${h[1]}"/>${drill(158,-1,h,u)}${drill(442,1,h,u)}`;
  return `<path d="M202,220 C188,90 412,90 398,220 C404,300 398,350 384,384 L216,384 C202,350 196,300 202,220Z" fill="${h[1]}"/>`;
}
function frontTails(id,L,u){ // 垂在胸前的頭髮
  const h=L.hair,f=`url(#h${u})`;
  if(L.back==='braid'){let s='';
    for(const d of[-1,1]){const X=300+d*98;
      for(let i=0;i<7;i++){const y=352+i*40,x=X+d*Math.sin(i*.6)*8,w=27-i*1.6;
        s+=`<path d="M${x},${y-10} C${x-w*1.3},${y-8} ${x-w},${y+32} ${x},${y+46} C${x+w},${y+32} ${x+w*1.3},${y-8} ${x},${y-10}Z" fill="${f}"/><path d="M${x},${y+4} Q${x+w*.9},${y+6} ${x+w*.3},${y+36}" fill="none" stroke="${h[1]}" stroke-width="5"/><path d="M${x-w*.6},${y+6} Q${x-w*.6},${y+20} ${x-w*.2},${y+30}" fill="none" stroke="${h[2]}" stroke-width="4" stroke-linecap="round" opacity=".7"/>`;}
      const e=X+d*Math.sin(3.6)*8;s+=`<rect x="${e-13}" y="634" width="26" height="12" rx="5" fill="#4e8a4c"/><path d="M${e-12},646 Q${e-18},680 ${e},694 Q${e+18},680 ${e+12},646Z" fill="${f}"/>`;}
    return s;}
  if(L.back==='low'){let s='';
    for(const d of[-1,1]){const x=300+d*92;
      s+=`<path d="M${x-d*20},350 C${x+d*46},420 ${x+d*54},560 ${x+d*18},720 Q${x+d*6},690 ${x-d*4},712 Q${x-d*6},680 ${x-d*20},690 C${x-d*4},560 ${x-d*20},440 ${x-d*28},372Z" fill="${f}"/>
      <path d="M${x+d*2},380 C${x+d*28},470 ${x+d*26},580 ${x+d*8},680" stroke="${h[1]}" stroke-width="5" fill="none" opacity=".7"/><path d="M${x+d*22},410 C${x+d*38},480 ${x+d*36},540 ${x+d*30},590" stroke="${h[2]}" stroke-width="5" fill="none" opacity=".6" stroke-linecap="round"/>
      <rect x="${x-19}" y="354" width="36" height="15" rx="7" fill="#d77fc4" transform="rotate(${d*-14} ${x} 361)"/>`;}
    return s;}
  return '';
}
function eyes(id,L,m){
  const closed=m==='happy',sleepy=id==='ruri'&&m!=='surprised',small=m==='surprised';
  let s='';
  for(const d of[-1,1]){const x=300+d*39,y=257;
    if(closed){s+=`<path d="M${x-19},${y+6} Q${x},${y-16} ${x+19},${y+6}" fill="none" stroke="#33202a" stroke-width="5.5" stroke-linecap="round"/><path d="M${x+d*18},${y+4} l${d*7},-3" stroke="#33202a" stroke-width="3.5" stroke-linecap="round"/>`;}
    else{
      const dx=m==='shy'?-5:0,dy=m==='shy'?4:m==='sad'?2:0,rx=small?11.5:14,ry=small?15:20;
      const c='c'+(++uid),g='g'+uid,top=sleepy?-9:m==='angry'?-15:-20;
      s+=`<clipPath id="${c}"><path d="M${x-d*19},${y+3} Q${x-d*14},${y+top} ${x+d*2},${y+top} Q${x+d*18},${y+top+2} ${x+d*21},${y+1} Q${x+d*17},${y+20} ${x},${y+21} Q${x-d*14},${y+20} ${x-d*19},${y+3}Z"/></clipPath>
      <linearGradient id="${g}" x2="0" y2="1"><stop offset=".1" stop-color="${L.eye[1]}"/><stop offset=".95" stop-color="${L.eye[0]}"/></linearGradient>
      <g clip-path="url(#${c})"><rect x="${x-26}" y="${y-26}" width="52" height="52" fill="#fffdfb"/><rect x="${x-26}" y="${y-26}" width="52" height="${sleepy?24:14}" fill="#d9c5cf" opacity=".7"/>
      <ellipse cx="${x+dx}" cy="${y+1+dy}" rx="${rx}" ry="${ry}" fill="url(#${g})"/><ellipse cx="${x+dx}" cy="${y+dy}" rx="${rx*.42}" ry="${ry*.46}" fill="#1d0f18"/>
      <ellipse cx="${x+dx}" cy="${y+12+dy}" rx="${rx*.6}" ry="5" fill="#fff" opacity=".3"/><ellipse cx="${x+dx-5}" cy="${y-7+dy+(sleepy?6:0)}" rx="4.6" ry="5.6" fill="#fff"/><circle cx="${x+dx+5}" cy="${y+9+dy}" r="2.4" fill="#fff"/></g>
      <path d="M${x-d*20},${y+3} Q${x-d*14},${y+top-2} ${x+d*2},${y+top-2} Q${x+d*18},${y+top} ${x+d*25},${y+1}" fill="none" stroke="#33202a" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M${x+d*21},${y-4} l${d*8},-5" stroke="#33202a" stroke-width="3.4" stroke-linecap="round"/><path d="M${x-d*11},${y+21} Q${x+d*4},${y+24} ${x+d*15},${y+16}" stroke="#7a4a50" stroke-width="2" fill="none" stroke-linecap="round"/>
      <path d="M${x-d*12},${y+top-9} Q${x+d*4},${y+top-13} ${x+d*18},${y+top-5}" stroke="${L.skin[1]}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
      if(m==='sad')s+=`<ellipse cx="${x+d*10}" cy="${y+19}" rx="5" ry="3.4" fill="#e6f5ff" opacity=".95"/>`;
    }
    const by=218+(small?-7:m==='angry'?5:0),ii=m==='angry'?9:m==='sad'||m==='shy'?-8:0; // 眉
    s+=`<path d="M${x-d*17},${by+ii} Q${x+d*2},${by-7+ii*.2} ${x+d*20},${by+(m==='angry'?-6:4)}" stroke="${L.brow}" stroke-width="4.4" fill="none" stroke-linecap="round"/>`;
  }
  return s;
}
function mouth(m){
  const st='fill="none" stroke="#9c4148" stroke-width="3.4" stroke-linecap="round"';
  return {smile:`<path d="M287,311 Q300,322 313,311" ${st}/>`,calm:`<path d="M290,314 Q300,317 310,313" ${st}/>`,
    happy:`<path d="M281,307 Q300,312 319,307 Q316,333 300,334 Q284,333 281,307Z" fill="#a93a45"/><path d="M288,326 Q300,317 312,326 Q307,334 300,334 Q293,334 288,326Z" fill="#f08a88"/>`,
    shy:`<path d="M289,315 Q294,310 300,314 Q306,318 311,312" ${st}/>`,sad:`<path d="M289,318 Q300,309 311,318" ${st}/>`,
    angry:`<path d="M284,319 Q300,302 317,318 Q300,327 284,319Z" fill="#a93a45"/><path d="M291,310 L309,310 L307,314 L293,314Z" fill="#fff"/>`,
    surprised:`<ellipse cx="300" cy="317" rx="7.5" ry="10" fill="#a93a45"/>`}[m]||'';
}
function outfit(id,L,u){
  const c=L.coat,k=L.coat2,T=L.top;
  const body='M266,392 C250,418 206,422 180,452 C154,484 146,620 138,900 L462,900 C454,620 446,484 420,452 C394,422 350,418 334,392Z';
  let s=`<path d="${body}" fill="${c}"/><clipPath id="b${u}"><path d="${body}"/></clipPath><g clip-path="url(#b${u})">`;
  const inner=(w,y)=>`<path d="M262,388 L${300-w},${y} L${300-w-14},900 L${300+w+14},900 L${300+w},${y} L338,388Z" fill="${T}"/><path d="M300,470 Q340,520 ${300+w+8},640 L${300+w+14},900 L320,900Z" fill="#6a4a6a" opacity=".09"/>`;
  const arms=`<path d="M196,560 C186,660 188,780 192,900 M404,560 C414,660 412,780 408,900" stroke="${k}" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M404,560 C430,640 440,760 436,900 L476,900 L460,480Z" fill="${k}" opacity=".55"/><path d="M168,560 q18,10 26,36 M432,600 q-14,8 -24,30" stroke="${k}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  const lapel=`<path d="M262,392 L226,430 L238,520 L276,640 L262,450Z M338,392 L374,430 L362,520 L324,640 L338,450Z" fill="${k}"/>`;
  const shirt=`<path d="M264,384 L300,424 L278,452 L250,404Z M336,384 L300,424 L322,452 L350,404Z" fill="#fff"/><path d="M264,384 L300,424 L336,384" fill="none" stroke="#c9bcc6" stroke-width="3"/>`;
  if(id==='rin')s+=inner(46,560)+arms+lapel+shirt+`<path d="M300,428 L282,446 L290,560 L300,582 L310,560 L318,446Z" fill="#c3203a"/><path d="M286,424 h28 l-5,24 h-18Z" fill="#9b1630"/>`;
  if(id==='mio')s+=inner(42,600)+arms+`<path d="M262,392 C238,460 250,560 256,900 L242,900 C234,600 220,470 244,402Z M338,392 C362,460 350,560 344,900 L358,900 C366,600 380,470 356,402Z" fill="${k}"/>`+[620,700,780].map(y=>`<circle cx="249" cy="${y}" r="7" fill="#fff"/>`).join('')+`<path d="M262,390 Q300,440 338,390 L342,406 Q300,462 258,406Z" fill="#e7eef8"/>`+[...Array(9)].map((_,i)=>`<path d="M${150+i*9},${520+i*3} v380" stroke="#fff" stroke-width="2" opacity=".18"/>`).join('');
  if(id==='akane')s+=inner(26,620)+arms+`<path d="M168,450 C150,560 146,700 142,900 L158,900 C162,700 168,560 184,440Z M432,450 C450,560 454,700 458,900 L442,900 C438,700 432,560 416,440Z" fill="#fff"/><path d="M256,382 L232,410 L262,520 L286,640 L278,470Z M344,382 L368,410 L338,520 L314,640 L322,470Z" fill="${k}"/><path d="M286,640 V900 M314,640 V900" stroke="#f0d9c8" stroke-width="4"/><rect x="309" y="632" width="10" height="24" rx="4" fill="#f5e6d8"/>`;
  if(id==='tsumugi')s+=inner(40,520)+arms+`<path d="M258,392 L300,560 L342,392 L362,404 L312,612 V900 H288 V612 L238,404Z" fill="${k}"/>`+shirt+`<path d="M300,424 L276,440 Q270,452 280,458 L300,440 L320,458 Q330,452 324,440Z" fill="#b6483f"/><path d="M298,440 L288,492 M302,440 L312,492" stroke="#b6483f" stroke-width="6" stroke-linecap="round"/>`;
  if(id==='reina')s+=inner(40,580)+arms+lapel+shirt+`<circle cx="300" cy="436" r="11" fill="#9a62c8"/><circle cx="297" cy="432" r="4" fill="#e6cdf8"/><circle cx="236" cy="500" r="9" fill="#e6b84a"/><path d="M286,470 Q292,530 284,600 M314,470 Q308,530 316,600" stroke="#d9d2e2" stroke-width="3" fill="none"/>`;
  if(id==='ruri')s+=inner(20,640)+arms+`<path d="M246,392 C220,404 206,430 214,456 C250,440 270,470 288,520 L300,560 L312,520 C330,470 350,440 386,456 C394,430 380,404 354,392 C340,440 260,440 246,392Z" fill="${k}"/><path d="M280,500 V600 M320,500 V580" stroke="#128a86" stroke-width="5" stroke-linecap="round"/><path d="M210,740 L390,740 L410,860 L190,860Z" fill="${k}" opacity=".7"/>`;
  if(id==='yako')s=`<path d="${body}" fill="${T}"/><clipPath id="b${u}"><path d="M250,398 C190,414 140,440 122,520 C104,620 98,720 92,800 Q200,770 300,650 Q400,770 508,800 C502,720 496,620 478,520 C460,440 410,414 350,398 Q300,470 250,398Z"/></clipPath><path d="M264,396 Q300,440 336,396 L336,420 Q300,462 264,420Z" fill="#d9c8e2"/><g clip-path="url(#b${u})"><rect width="600" height="900" fill="${c}"/><path d="M300,650 Q400,770 508,800 L478,520 L380,440Z" fill="${k}" opacity=".7"/><path d="M250,398 Q270,520 300,640 M350,398 Q330,520 300,640" stroke="${k}" stroke-width="8" fill="none"/><path d="M160,470 Q180,600 150,760 M210,440 Q230,560 220,720 M440,470 Q420,600 450,760" stroke="${k}" stroke-width="5" fill="none" opacity=".8"/><path d="M92,800 Q200,770 300,650 Q400,770 508,800" stroke="#c9aee6" stroke-width="12" fill="none" stroke-dasharray="3 9"/></g><g><circle cx="300" cy="640" r="14" fill="#d77fc4"/><circle cx="296" cy="636" r="5" fill="#f7d5ee"/>`;
  return s+'</g>';
}
function extras(id,L){
  if(id==='rin'){const b=(x,d)=>`<path d="M${x},104 C${x+d*30},60 ${x+d*74},64 ${x+d*78},92 C${x+d*82},124 ${x+d*40},136 ${x},112Z" fill="#c3203a"/><path d="M${x+d*8},108 Q${x+d*44},98 ${x+d*72},112 Q${x+d*56},130 ${x},112Z" fill="#8f1229"/>`;
    return b(300,-1)+b(300,1)+`<path d="M292,112 L262,158 L284,150 L298,118Z M308,112 L338,158 L316,150 L302,118Z" fill="#a81a34"/><rect x="286" y="92" width="28" height="28" rx="9" fill="#d93450"/>`;}
  if(id==='mio')return `<path d="M304,106 C296,70 330,46 356,62 C334,62 322,84 322,108Z" fill="${L.hair[0]}" stroke="${L.hair[1]}" stroke-width="2.5"/><g transform="translate(364 196) rotate(12)" stroke="#2f86cf" stroke-width="5" stroke-linecap="round">${[0,60,120].map(a=>`<g transform="rotate(${a})"><path d="M0,-19 V19 M-6,-15 L0,-9 L6,-15 M-6,15 L0,9 L6,15" fill="none"/></g>`).join('')}</g>`;
  if(id==='akane')return `<path d="M334,94 q18,-18 34,-2 q6,18 -12,30 q-20,-4 -22,-28Z" fill="#fff3e4"/><path d="M340,98 q14,-8 24,0" stroke="#e0c8b4" stroke-width="3" fill="none"/>`;
  if(id==='tsumugi')return `<g fill="#fff" fill-opacity=".16" stroke="#4a3328" stroke-width="4.5"><rect x="230" y="236" width="60" height="50" rx="22"/><rect x="310" y="236" width="60" height="50" rx="22"/><path d="M290,256 Q300,250 310,256 M230,256 L212,250 M370,256 L388,250" fill="none"/></g><path d="M240,250 l10,-8 M320,250 l10,-8" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".9"/>`;
  if(id==='reina')return [[-1,204],[1,396]].map(([d,x])=>`<g transform="translate(${x} 190)"><path d="M0,0 C${d*10},-32 ${d*44},-34 ${d*42},-8 C${d*44},14 ${d*12},18 0,0 C${-d*12},-26 ${-d*32},-22 ${-d*28},-4 C${-d*26},12 ${-d*8},12 0,0Z" fill="#5c3a86"/><circle r="8" fill="#9a62c8"/></g>`).join('');
  if(id==='ruri')return `<g><path d="M232,408 C222,470 262,492 300,492 C338,492 378,470 368,408" fill="none" stroke="#2c3644" stroke-width="13"/><rect x="206" y="392" width="42" height="62" rx="18" fill="#2c3644"/><rect x="352" y="392" width="42" height="62" rx="18" fill="#2c3644"/><rect x="212" y="404" width="12" height="38" rx="6" fill="#f2cb3a"/><rect x="376" y="404" width="12" height="38" rx="6" fill="#f2cb3a"/></g>`;
  if(id==='yako')return `<path d="M362,190 q14,-20 20,2 q18,0 4,14 q4,18 -12,8 q-16,8 -14,-8 q-14,-12 2,-16Z" fill="#d77fc4"/><circle cx="373" cy="201" r="4" fill="#fbe6a8"/>`;
  return '';
}
function person(id,mood='calm',box='60 30 480 870'){
  const L=LOOK[id],u=++uid,h=L.hair,[s0,s1]=L.skin;
  // 瀏海：由髮尖座標串成
  let b='M398,268 C410,120 352,88 300,88 C248,88 190,120 202,268 ',px=206,py=232;
  b+=`Q208,236 ${L.tips[0][0]-20},206 `;
  L.tips.forEach(([x,y],i)=>{const n=L.tips[i+1],vx=n?(x+n[0])/2+2:386,vy=n?Math.min(y,n[1])-26:204;
    b+=`Q${x-9},${y-12} ${x},${y} Q${x+7},${y-14} ${vx},${vy} `;});
  b+='Q394,236 398,268Z';
  const blush=mood==='shy'||mood==='happy'||mood==='angry';
  return `<svg viewBox="${box}" class="person" aria-hidden="true"><defs><linearGradient id="h${u}" x1=".2" x2=".7" y2="1"><stop stop-color="${h[0]}"/><stop offset=".55" stop-color="${h[0]}"/><stop offset="1" stop-color="${h[1]}"/></linearGradient><clipPath id="f${u}"><path d="M210,196 C208,268 222,306 262,340 Q286,360 300,361 Q314,360 338,340 C378,306 392,268 390,196 C388,126 212,126 210,196Z"/></clipPath><clipPath id="r${u}"><path d="${b}"/></clipPath></defs>
  ${backHair(id,L,u)}
  <path d="M272,320 V396 Q300,440 328,396 V320Z" fill="${s0}"/><path d="M272,340 Q300,372 328,340 V366 Q302,394 272,372Z" fill="${s1}"/>
  ${outfit(id,L,u)}
  ${id==='ruri'?extras(id,L):''}
  <path d="M212,240 q-16,-8 -14,14 q2,24 20,28Z M388,240 q16,-8 14,14 q-2,24 -20,28Z" fill="${s1}"/>
  <g clip-path="url(#f${u})"><rect x="190" y="100" width="220" height="280" fill="${s0}"/><path d="M200,100 H400 V236 Q300,266 200,236Z" fill="${s1}" opacity=".6"/><path d="M392,200 Q384,300 316,362 L400,362Z" fill="${s1}" opacity=".4"/></g>
  ${blush?`<g opacity="${mood==='happy'?.45:.75}"><ellipse cx="246" cy="292" rx="19" ry="10" fill="#f58c8c"/><ellipse cx="354" cy="292" rx="19" ry="10" fill="#f58c8c"/><path d="M239,295 l5,-8 M248,296 l5,-8 M347,295 l5,-8 M356,296 l5,-8" stroke="#d95f68" stroke-width="2.4" stroke-linecap="round"/></g>`:''}
  <path d="M299,288 q4,3 0,6" stroke="${s1}" stroke-width="3.4" fill="none" stroke-linecap="round"/>
  ${mouth(mood)}
  <path d="${b}" fill="url(#h${u})"/>
  <g clip-path="url(#r${u})"><path d="M216,186 Q300,128 384,186 Q356,168 340,178 Q322,157 300,168 Q276,157 260,178 Q244,168 216,186Z" fill="${h[2]}" opacity=".75"/>
  ${L.tips.slice(0,-1).map(([x,y],i)=>{const n=L.tips[i+1],vx=(x+n[0])/2+2;return `<path d="M${vx},${Math.min(y,n[1])-26} Q${vx+(300-vx)*.1},180 ${300+(vx-300)*.45},122" stroke="${h[1]}" stroke-width="3" fill="none" opacity=".7"/>`}).join('')}</g>
  <path d="M222,140 C196,180 194,${L.side-70} 224,${L.side} C218,${L.side-50} 232,230 246,170Z M378,140 C404,180 406,${L.side-70} 376,${L.side} C382,${L.side-50} 368,230 354,170Z" fill="url(#h${u})"/>
  <g>${eyes(id,L,mood)}</g>
  ${id==='ruri'?'':extras(id,L)}${frontTails(id,L,u)}</svg>`;
}
const face=(id,m)=>person(id,m,id==='reina'||id==='akane'?'165 60 270 340':'165 50 270 340');

/* ---------- 場景 ---------- */
const R=(x,y,w,h,f,o='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${o}/>`;
const P=(d,f,o='')=>`<path d="${d}" fill="${f}" ${o}/>`;
const rnd=s=>()=>(s=(s*16807)%2147483647)/2147483647;
const rep=(n,f)=>[...Array(n)].map((_,i)=>f(i)).join('');
const grad=(id,...c)=>`<linearGradient id="${id}" x2="0" y2="1">${c.map((k,i)=>`<stop offset="${i/(c.length-1)}" stop-color="${k}"/>`).join('')}</linearGradient>`;
function city(y,c,seed,lit,hmax=220){const r=rnd(seed);let x=-20,s='';while(x<1620){const w=60+r()*90,h=70+r()*hmax;s+=R(x,y-h,w+1,h+400,c);if(lit)for(let i=0;i<w/22-1;i++)for(let j=0;j<h/30-1;j++)if(r()<.38)s+=R(x+12+i*22,y-h+14+j*30,10,14,lit,'opacity=".85"');x+=w}return s}
const lamp=(x,y,h,c='#ffe2a8')=>`<circle cx="${x}" cy="${y-h}" r="120" fill="${c}" opacity=".13"/><circle cx="${x}" cy="${y-h}" r="60" fill="${c}" opacity=".22"/>`+R(x-5,y-h,10,h,'#3b2434')+P(`M${x-26},${y-h+8} L${x-16},${y-h-34} H${x+16} L${x+26},${y-h+8}Z`,c)+R(x-20,y-h-42,40,9,'#3b2434');
const BG={
  stairs:()=>{const g=grad('gs','#e9a08f','#f6d2b4');
    return g+R(0,0,1600,900,'#8b5560')+P('M0,0 H1600 V500 L1040,560 H560 L0,500Z','#a4666c')+R(560,70,480,400,'#5d3442')+R(580,90,440,360,'url(#gs)')+city(450,'#b56a72',7,0,60).replace(/<rect/g,'<rect clip-path="url(#win)"')+`<clipPath id="win">${R(580,90,440,360,'#000')}</clipPath>`+`<circle cx="720" cy="300" r="46" fill="#fff0d2"/>`+R(794,90,12,360,'#5d3442')+R(580,262,440,12,'#5d3442')+
    P('M560,470 H1040 L1060,500 H540Z','#744352')+rep(9,i=>{const y=520+i*(18+i*4),h=(18+i*4)+8,w=520+i*150;return R(800-w/2,y,w,h*.42,i%2?'#d9a093':'#dfa99a')+R(800-w/2,y+h*.42,w,h*.62,'#84505c')})+
    P('M640,512 L960,512 L1240,900 L300,900Z','#fff0d2','opacity=".17"')+P('M520,430 L20,740 L20,790 L520,462Z','#542e3d')+rep(6,i=>R(60+i*84,476+(5-i)*50,9,210,'#542e3d'))+P('M1080,430 L1580,740 L1580,790 L1080,462Z','#542e3d')+rep(6,i=>R(1110+i*84,476+i*50,9,210,'#542e3d'))},
  izakaya:()=>R(0,0,1600,900,'#5a2a24')+R(0,0,1600,120,'#3b1a1b')+rep(9,i=>R(i*200-20,120,14,560,'#3f1d1c'))+R(0,560,1600,18,'#3f1d1c')+rep(7,i=>R(90+i*220,190,96,230,'#f3dfc0')+rep(4,j=>R(112+i*220+(j%2)*26,214+j*46,j%2?22:16,34,'#8f3a30')))+rep(6,i=>{const x=130+i*270;return R(x-2,0,4,70,'#1f0e10')+`<circle cx="${x}" cy="140" r="130" fill="#ffb066" opacity=".16"/><ellipse cx="${x}" cy="140" rx="58" ry="70" fill="#d8402f"/><path d="M${x+20},76 Q${x+72},140 ${x+20},205 Q${x+40},140 ${x+20},76Z" fill="#a02a24"/>`+rep(5,j=>`<path d="M${x-54+Math.abs(j-2)*8},${100+j*20} H${x+54-Math.abs(j-2)*8}" stroke="#a02a24" stroke-width="3"/>`)+R(x-26,64,52,12,'#2a1214')+R(x-26,204,52,12,'#2a1214')})+P('M0,660 H1600 V900 H0Z','#9c5a36')+R(0,660,1600,22,'#c57a48')+rep(6,i=>`<ellipse cx="${120+i*280}" cy="730" rx="86" ry="22" fill="#f0e6da"/><ellipse cx="${120+i*280}" cy="722" rx="60" ry="15" fill="#c97f35"/><ellipse cx="${98+i*280}" cy="712" rx="24" ry="15" fill="#e09a47"/><ellipse cx="${140+i*280}" cy="710" rx="26" ry="16" fill="#d98c3b"/>`),
  roof:()=>grad('gr','#6f86b4','#e8a9a6','#fbd8b8')+R(0,0,1600,900,'url(#gr)')+P('M100,180 Q240,130 360,176 Q500,150 560,200 H60Z M1050,260 Q1180,206 1300,250 Q1420,230 1500,280 H1000Z','#f9d9d0','opacity=".7"')+city(620,'#b0849a',11,0,170)+city(690,'#7a5a78',23,'#ffdf9e',190)+R(0,690,1600,210,'#c9b6bd')+P('M0,690 H1600 V730 H0Z','#a892a0')+rep(27,i=>R(i*62,440,6,260,'#f3e8ea'))+R(0,440,1600,12,'#fff6f4')+R(0,560,1600,6,'#f3e8ea')+R(1180,500,330,24,'#e9e1e4')+R(1200,370,250,230,'#dcd0d6')+rep(6,i=>R(1216,392+i*30,218,10,'#b7a5b0'))+R(60,700,360,26,'#8c5e4f')+R(60,640,360,22,'#a06e5b')+R(84,640,14,150,'#4c3440')+R(384,640,14,150,'#4c3440')+rep(3,i=>P(`M${620+i*110},470 q50,20 90,0 v120 q-45,24 -90,0Z`,'#fff','opacity=".88"')),
  track:()=>grad('gt','#5a7bb0','#f0b79a','#fbdcae')+R(0,0,1600,900,'url(#gt)')+`<circle cx="1180" cy="380" r="58" fill="#fff3d0"/>`+city(480,'#a77f8c',31,0,110)+R(0,440,1600,16,'#6e4a58')+rep(5,i=>R(160+i*330,440,26,90,'#6e4a58'))+P('M0,520 Q800,480 1600,520 V620 H0Z','#7c9ab8')+P('M1080,512 L1280,512 L1360,600 H1000Z','#ffe7b4','opacity=".7"')+P('M0,590 Q800,550 1600,590 V680 H0Z','#8a8a4e')+P('M0,650 H1600 V900 H0Z','#b8513d')+rep(6,i=>P(`M${-400+i*420},900 L${620+i*66},650 h5 L${-384+i*420},900Z`,'#fbe9dc'))+P('M0,650 H1600 V664 H0Z','#9a3f30')+R(60,620,380,24,'#d9c3a8')+R(80,640,16,110,'#4c3440')+R(400,640,16,110,'#4c3440')+lamp(1460,660,470,'#fff0c8'),
  room:()=>R(0,0,1600,900,'#e3b79e')+P('M0,0 H1600 V90 H0Z','#cf9c86')+grad('gw','#3f3a63','#86617f')+R(560,120,520,400,'#fbeee2')+R(582,142,476,356,'url(#gw)')+`<clipPath id="rw">${R(582,142,476,356,'#000')}</clipPath><g clip-path="url(#rw)">${city(498,'#4d3a5c',5,'#ffd98c',150)}</g>`+R(812,142,14,356,'#fbeee2')+P('M520,96 H660 Q640,340 590,560 H520Z M1120,96 H980 Q1000,340 1050,560 H1120Z','#b4544f')+P('M560,96 Q560,340 540,560 H560 Q590,340 600,96Z M1080,96 Q1080,340 1100,560 H1080 Q1050,340 1040,96Z','#8f3c40')+R(500,84,640,14,'#6b4136')+R(1210,190,300,470,'#8a5746')+rep(4,j=>R(1226,206+j*114,268,98,'#5f3a34')+rep(9,i=>R(1234+i*28,206+j*114+18+((i*7+j*3)%5)*5,22,80-((i*7+j*3)%5)*5,['#c3203a','#e8d5b8','#4f7f8c','#d99a4e','#7d5a80'][(i+j*2)%5])))+R(0,680,1600,220,'#a86f55')+R(0,680,1600,14,'#7d4c3e')+R(60,540,380,22,'#7a4a3c')+R(80,560,20,190,'#6b3f34')+R(400,560,20,190,'#6b3f34')+R(110,480,120,60,'#f6eee4')+R(122,466,110,20,'#d8b48c')+`<circle cx="350" cy="420" r="130" fill="#fff0c0" opacity=".3"/>`+P('M310,450 L330,390 H376 L396,450Z','#fff0c8')+R(349,450,8,80,'#54342e')+`<ellipse cx="353" cy="536" rx="34" ry="8" fill="#54342e"/>`,
  arcade:()=>R(0,0,1600,900,'#5b3650')+P('M0,0 H1600 L1060,250 H540Z','#e6c0a4')+rep(8,i=>P(`M${i*228},0 h12 L${545+i*74},250 h-6Z`,'#a8747a'))+R(540,250,520,300,'#f2c39a')+P('M540,550 L540,330 H600 V420 H660 V360 H730 V440 H800 V380 H880 V430 H960 V350 H1060 V550Z','#c98a80')+P('M540,550 H1060 L1600,900 H0Z','#b98b86')+rep(7,i=>P(`M0,${900-i*4} L540,550 L540,550Z`,'#fff'))+rep(6,i=>P(`M${540+i*88},550 h44 L${i*290+130},900 h-150Z`,'#cfa49a','opacity=".55"'))+
    [[0,'#c3493d','#f6e3c6'],[1,'#3e7f7c','#fbe7b8'],[2,'#d99437','#fff0cf']].map(([i,c,w])=>{const a=i*180,b=a+180,t=x=>i=>0,y0=x=>x*250/540,y1=x=>900-x*350/540;
      const m=(x,f)=>y0(x)+(y1(x)-y0(x))*f;const q=(f,g,k)=>`M${a+8},${m(a+8,f)} L${b-8},${m(b-8,f)} L${b-8},${m(b-8,g)} L${a+8},${m(a+8,g)}Z`;
      const mir=d=>d.replace(/([ML ])(\d+(?:\.\d+)?),/g,(_,p,x)=>p+(1600-x)+',');
      return [d=>d,mir].map((M,s)=>P(M(q(.12,.28)),s?w:c)+P(M(q(.32,.42)),s?c:'#fff3e0')+P(M(q(.44,.95)),s&&i===2?'#4a2c40':w)+P(M(q(.7,.95)),s&&i===2?'#3b2234':'#a0604e')).join('')}).join('')+rep(9,i=>`<circle cx="${200+i*150}" cy="${120+Math.abs(i-4)*-14+50}" r="${11}" fill="#fff0c0"/><circle cx="${200+i*150}" cy="${170+Math.abs(i-4)*-14}" r="34" fill="#ffe2a0" opacity=".25"/>`),
  books:()=>{const r=rnd(99),C=['#8f3f34','#c98b4a','#4c6b58','#e6d2ac','#59465f','#ad6a4a','#2f5a63','#d4b483'];
    const shelf=(x,w)=>R(x,60,w,640,'#5c3524')+rep(5,j=>{let s=R(x+14,76+j*124,w-28,108,'#38201a'),k=x+18;while(k<x+w-40){const bw=14+r()*18,bh=66+r()*34;s+=R(k,184+j*124-bh,bw,bh,C[r()*8|0])+R(k+3,184+j*124-bh+12,bw-6,4,'#f7e8c8','opacity=".6"');k+=bw+1.5}return s});
    return R(0,0,1600,900,'#7d4a31')+shelf(-20,480)+shelf(1140,480)+R(460,60,680,640,'#d7a266')+R(530,140,540,400,'#5c3524')+grad('gb','#4d4a72','#9a6a86')+R(550,160,500,360,'url(#gb)')+`<clipPath id="bw">${R(550,160,500,360,'#000')}</clipPath><g clip-path="url(#bw)">${city(520,'#574064',17,'#ffd98c',130)}</g>`+R(792,160,14,360,'#5c3524')+R(550,330,500,10,'#5c3524')+R(0,700,1600,200,'#9b6a4e')+rep(5,j=>rep(18,i=>R(i*92+(j%2)*46-46,704+j*40,88,36,(i+j*2)%3?'#a9866f':'#f0e4d3')))+[340,800,1260].map(x=>R(x-2,0,4,60,'#2c1713')+`<circle cx="${x}" cy="110" r="210" fill="#ffdc8c" opacity=".16"/>`+P(`M${x-60},108 Q${x-46},56 ${x},56 Q${x+46},56 ${x+60},108Z`,'#3f6b58')+`<ellipse cx="${x}" cy="110" rx="40" ry="12" fill="#fff3c4"/>`).join('')},
  market:()=>{const C=['#d8482c','#f0b43c','#4e9a6a','#3f8fc4','#e88fa0','#f6efe2'];const sh=(x,w)=>R(x,170,w,520,'#e9e4e6')+rep(4,j=>R(x+10,190+j*126,w-20,100,'#c7bfc8')+rep(Math.floor((w-30)/44),i=>R(x+18+i*44,212+j*126+((i*3+j)%3)*9,36,78-((i*3+j)%3)*9,C[(i>>1)+j&&((i>>1)+j)%6],'rx="5"')+R(x+22+i*44,240+j*126,28,16,'#fff','opacity=".75"'))+R(x+10,290+j*126,w-20,16,'#fff8c8')+rep(Math.floor((w-30)/88),i=>R(x+24+i*88,292+j*126,40,12,'#d8323a')));
    return R(0,0,1600,900,'#f3ecea')+R(0,0,1600,130,'#dfd3d6')+rep(4,i=>P(`M${120+i*400},30 h240 l20,40 h-280Z`,'#fffdf4'))+sh(-20,500)+sh(1120,500)+R(480,230,640,440,'#fbf6f3')+R(520,260,560,60,'#c3203a')+`<text x="800" y="304" font-size="40" font-weight="700" text-anchor="middle" fill="#fff" font-family="Noto Sans TC,sans-serif">本日特價　蛋</text>`+R(520,340,560,330,'#d9cdd2')+rep(3,j=>rep(6,i=>R(536+i*90,360+j*100,78,64,'#f8f1e4','rx="8"')+rep(3,k=>`<ellipse cx="${552+i*90+k*23}" cy="${384+j*100}" rx="10" ry="13" fill="#e8b98e"/>`)))+R(0,690,1600,210,'#d8c9c6')+P('M480,690 H1120 L1360,900 H240Z','#efe4e0')},
  street:()=>grad('gst','#40355c','#9a5f7c','#e8a08c')+R(0,0,1600,900,'url(#gst)')+city(640,'#7a4d6c',3,'#ffd79a',260)+city(720,'#4d3048',9,'#ffe0a4',200)+R(0,700,1600,200,'#5c4256')+P('M0,700 H1600 V722 H0Z','#8b6a7c')+R(480,470,640,240,'#3b2434')+R(460,440,680,40,'#c3203a')+R(700,452,200,18,'#fff')+rep(6,i=>R(504+i*102,510,84,130,'#ffe6b4'))+lamp(230,790,430)+lamp(1390,790,430)+P('M0,780 H1600 V788 H0Z','#e8c9b8','opacity=".5"'),
  archive:()=>R(0,0,1600,900,'#23504f')+R(0,0,1600,90,'#173a3b')+rep(4,i=>R(100+i*400,40,220,16,'#eaf7e6')+P(`M${100+i*400},56 h220 l120,500 h-460Z`,'#d9f5e4','opacity=".07"'))+[[-20,440],[1180,440]].map(([x,w])=>R(x,110,w,600,'#7b9a92')+rep(6,j=>R(x+12,126+j*97,w-24,80,'#183537')+rep(Math.floor((w-40)/36),i=>R(x+18+i*36,138+j*97,31,68,['#e8dcc0','#d9c79c','#f0e8d4','#c96f4a'][(i*5+j*3)%7%4])+R(x+22+i*36,150+j*97,23,20,'#fff')+R(x+25+i*36,156+j*97,17,3,'#4b5a58')))).join('')+R(420,150,760,410,'#2d6462')+R(480,200,640,200,'#1b4143')+rep(2,i=>`<g transform="translate(${650+i*300} 300)"><circle r="76" fill="#d6c9ab"/><circle r="66" fill="#6b4a3a"/><circle r="28" fill="#d6c9ab"/>${rep(3,k=>`<rect x="-5" y="-26" width="10" height="16" fill="#1b4143" transform="rotate(${k*120})"/>`)}</g>`)+rep(24,i=>R(500+i*25,430+Math.abs(Math.sin(i*1.7))*24,12,90-Math.abs(Math.sin(i*1.7))*48,'#f2cb3a'))+R(0,700,1600,200,'#1c4142')+R(380,620,840,30,'#b98a5c')+R(410,650,24,170,'#8a6242')+R(1166,650,24,170,'#8a6242'),
  balcony:()=>{const r=rnd(77);return grad('gy','#7f8fc0','#dba6bd','#f9d3c4')+R(0,0,1600,900,'url(#gy)')+city(600,'#a783a6',41,0,150)+city(680,'#75587f',43,'#ffe3ac',160)+R(0,600,1600,16,'#efe3e8')+rep(33,i=>R(i*50,610,8,130,'#efe3e8'))+R(0,730,1600,170,'#a88497')+[[-10,430],[1160,450]].map(([x,w])=>P(`M${x},260 L${x+w/2},150 L${x+w},260 V760 H${x}Z`,'#f5fbff','opacity=".26"')+rep(4,i=>{const X=x+60+i*((w-100)/3),y0=300+(i%2)*40;return R(X-4,y0,8,430,'#6b8a4c')+rep(16,()=>{const lx=X-58+r()*116,ly=y0+r()*350;return `<ellipse cx="${lx}" cy="${ly}" rx="${20+r()*16}" ry="${11+r()*6}" fill="${['#4f8a48','#6da356','#3b6f42'][r()*3|0]}" transform="rotate(${r()*80-40} ${lx} ${ly})"/>`})+rep(6,()=>{const lx=X-44+r()*88,ly=y0+40+r()*300;return `<circle cx="${lx}" cy="${ly}" r="15" fill="#d8322c"/><circle cx="${lx-5}" cy="${ly-5}" r="4" fill="#ffb8a0"/><path d="M${lx-7},${ly-14} l7,6 l7,-6" stroke="#3b6f42" stroke-width="4" fill="none"/>`})+P(`M${X-44},720 h88 l-12,80 h-64Z`,'#b9604a')+R(X-50,708,100,20,'#cf7458')})+`<path d="M${x},260 L${x+w/2},150 L${x+w},260 V760 H${x}Z M${x},260 H${x+w}" fill="none" stroke="#fff" stroke-width="9"/>`).join('')},
  oldschool:()=>grad('go','#e8a193','#f9d9b4')+R(0,0,1600,900,'#c98f72')+R(0,0,1600,80,'#7a4a40')+rep(3,i=>{const x=60+i*250;return R(x,130,220,330,'#f5e6d0')+R(x+12,142,196,306,'url(#go)')+P(`M${x+12},400 q50,-40 100,-10 q50,-40 96,0 v58 h-196Z`,'#b5727a')+R(x+104,142,12,306,'#f5e6d0')+R(x+12,280,196,10,'#f5e6d0')})+R(850,130,690,350,'#7a4a34')+R(868,148,654,314,'#2f5a4a')+`<g font-family="LXGW WenKai TC,Noto Sans TC,sans-serif" fill="#f4f0e2"><text x="1195" y="270" font-size="68" text-anchor="middle">歡迎光臨</text><text x="1195" y="345" font-size="34" text-anchor="middle" opacity=".85">誰都可以進來的地方</text></g><path d="M930,410 l40,-34 l40,34 v36 h-80Z M1400,390 q20,-30 40,0 q-10,30 -20,40 q-14,-14 -20,-40" fill="none" stroke="#f4b8a8" stroke-width="5"/>`+R(0,540,1600,40,'#a86b52')+R(0,580,1600,320,'#b57a58')+rep(9,i=>P(`M${-300+i*280},900 L${400+i*100},580 h4 L${-292+i*280},900Z`,'#8f5a44'))+rep(3,i=>P(`M${80+i*250},580 h200 l-120,320 h-260Z`,'#ffeec8','opacity=".22"'))+[[90,650],[1230,650],[1420,690]].map(([x,y])=>R(x,y,190,20,'#d9a56e')+R(x+8,y+20,174,34,'#a06b46')+R(x+14,y+54,10,150,'#5c4a4c')+R(x+166,y+54,10,150,'#5c4a4c')).join('')+rep(14,i=>`<circle cx="${60+i*114}" cy="${96+Math.sin(i*1.3)*8}" r="9" fill="#fff0b8"/><circle cx="${60+i*114}" cy="${96+Math.sin(i*1.3)*8}" r="24" fill="#ffe6a0" opacity=".3"/>`),
  snow:()=>grad('gn','#4b3a66','#a9627e','#f0ac98')+R(0,0,1600,900,'url(#gn)')+city(600,'#83506f',19,'#ffdca0',150)+R(260,300,1080,360,'#6a3b46')+R(230,270,1140,40,'#fff4f0')+P('M700,270 L800,170 L900,270Z','#6a3b46')+P('M680,272 L800,150 L920,272 L896,276 L800,182 L704,276Z','#fff4f0')+`<circle cx="800" cy="236" r="22" fill="#fff3d0"/><path d="M800,236 v-14 M800,236 h10" stroke="#6a3b46" stroke-width="4"/>`+rep(9,i=>i===4?R(740,480,120,180,'#ffe2a4')+R(796,480,8,180,'#6a3b46'):R(300+i*114,350,72,96,'#ffe2a4')+R(332+i*114,350,6,96,'#6a3b46')+R(300+i*114,500,72,96,'#ffe2a4')+R(332+i*114,500,6,96,'#6a3b46'))+P('M0,650 Q400,620 800,650 T1600,640 V900 H0Z','#f3dfe2')+P('M740,655 H860 L1060,900 H540Z','#fff3d6','opacity=".8"')+P('M0,760 Q300,720 620,780 Q1100,840 1600,740 V900 H0Z','#fff6f5','opacity=".9"')+lamp(130,780,420)+lamp(1470,780,420)+[60,1540].map(x=>P(`M${x},420 l-90,180 h50 l-70,150 h220 l-70,-150 h50Z`,'#54394e')+P(`M${x},420 l-50,100 q50,-22 100,0Z M${x-66},700 q66,-40 132,0 l-24,-52 h-84Z`,'#fff4f2')).join(''),
  sea:()=>grad('gse','#6fa6c9','#f6d3b6')+grad('gse2','#e9b9a4','#3f7f9c')+R(0,0,1600,520,'url(#gse)')+`<circle cx="1120" cy="430" r="66" fill="#fff6dc"/>`+P('M150,200 Q300,140 430,190 Q560,170 640,226 H100Z','#fff','opacity=".7"')+R(0,500,1600,260,'url(#gse2)')+rep(9,i=>R(1120-60-i*14,512+i*24,120+i*28,6,'#fff3d6','opacity=".7"'))+P('M0,480 Q180,400 420,500 L420,520 H0Z','#5f8a7c')+R(80,300,250,170,'#fbf3ec')+R(70,288,270,16,'#c3726a')+rep(5,i=>R(100+i*44,326,26,40,'#8fc0d6')+R(100+i*44,396,26,40,'#8fc0d6'))+R(0,740,1600,160,'#e9d2b8')+R(0,700,1600,16,'#fff')+R(0,730,1600,10,'#fff')+rep(17,i=>R(i*100,700,14,100,'#fff'))
};
const scene=k=>`<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${BG[k]()}</svg>`;
