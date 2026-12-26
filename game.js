{
const $=i=>document.getElementById(i),GIRLS=['mio','akane','tsumugi','reina','ruri','yako'];
const DAYS=['十二月二日','十二月七日','十二月十四日','十二月十七日','十二月二十一日']; // 舊存檔的日期，只用來顯示
// 共同篇的順序。pick：假日，直接約一個人。lock：依好感決定走進誰的篇章
const FLOW=['cage','c1','c2','c3','pick1','c4','group','pick2','c5','c6','lock'];
const PICKS={pick1:['十二月六日　星期日','難得的休假。手機裡有幾則訊息。今天只來得及見一個人。'],pick2:['十二月十三日　星期日','又是星期日。離平安夜，還有十一天。今天想見誰？']};
const ROUTE_DAYS=['十二月十七日','十二月二十日','十二月二十一日'],NEED=4; // 好感不到 NEED，就不會走進任何人的篇章
const ENDS={mio:['有關係','南方的十二月','春天的信'],akane:['沒有風','零到十','第一個客人的位子'],tsumugi:['截稿日','給蝴蝶結是紅色的人','還沒寫好'],reina:['陳述書','期限欄','十一點四十分'],ruri:['十一秒','還沒有完','樣本不足'],yako:['猜謎時間','凜','左邊的腳印']};
const KIND=['戀人結局','真結局','錯過'];
const THANKS={mio:'mio shy: 好長……整個手都可以藏進來。凜，妳一直都有在看呢。',akane:'akane surprised: 秤！……這是在說我的飯糰吧！絕對是吧！！我會用的！！',tsumugi:'tsumugi happy: 十、十二枝……。可以寫不出來十二次了。謝、謝謝妳。',reina:'reina shy: ……按鍵很好按。才、才不是因為妳送的才這麼說。',ruri:'ruri surprised: 空白的……。確認。第一卷要錄什麼，已經決定了。',yako:'yako surprised: ……淡紫色的，還有葉子。……御堂同學，這種時候應該先預告喔。會來不及說笑話呢。'};
/* 存取 */
const KEY='december-lookback';
const get=k=>{try{return JSON.parse(localStorage.getItem(KEY+k))}catch{return null}},put=(k,v)=>{try{localStorage.setItem(KEY+k,JSON.stringify(v));return true}catch{return false}},del=k=>{try{localStorage.removeItem(KEY+k)}catch{}};
let S=null,found=get('-ends')||{},auto=false,skip=false,typing=0,timer=0,full='';
const zero=()=>Object.fromEntries(GIRLS.map(g=>[g,0]));
const fresh=()=>({v:2,step:0,route:'',own:zero(),flags:[],d:'',phase:'play',q:[],then:'day',bg:'stairs',cast:[],mood:{},mode:'',day:0,aff:Object.fromEntries(GIRLS.map(g=>[g,0])),ev:Object.fromEntries(GIRLS.map(g=>[g,0])),looks:Object.fromEntries(GIRLS.map(g=>[g,0])),gift:'',who:'',log:[],eve:null});
/* 劇本解析 */
function parse(src){
  const out=[];let ch=null,sub=null;
  for(const raw of src.split('\n')){
    if(!raw.trim())continue;
    const ind=raw.startsWith('  '),s=raw.trim();
    if(ind&&sub){sub.push(line(s));continue}
    if(s[0]==='?'){const[x,a='']=s.slice(1).split('|');if(!ch)out.push(ch={t:'ch',o:[]});ch.o.push({x:x.trim(),...effect(a),r:sub=[]});continue}
    ch=null;sub=null;
    if(s[0]==='<'){const[x,a]=s.slice(1).split('|'),l={t:'look',x:x.trim(),r:sub=[]};if(a)l.e=effect(a).e;out.push(l);continue}
    out.push(line(s));
  }
  return out;
}
// 「2」給目前這個人，「1 all」給所有人，「mio+2 akane-1」分別給，「#記號」留到以後用
function effect(a){
  const o={a:0,to:'',e:{},f:''};
  for(const k of a.trim().split(/\s+/)){let m;if(k[0]==='#')o.f=k.slice(1);else if(m=k.match(/^([a-z]+)([+-]\d+)$/))o.e[m[1]]=+m[2];else if(/^-?\d+$/.test(k))o.a=+k;else if(k)o.to=k}
  return o;
}
function line(s){
  if(s[0]==='@'){const[c,...v]=s.slice(1).split(' ');return{t:c,v}}
  if(s[0]==='#')return{t:'day',x:s.slice(1).trim()};
  if(s[0]===':')return{t:'say',w:'',x:s.slice(1).trim()};
  const i=s.indexOf(':'),[w,m]=s.slice(0,i).split(' ');return{t:'say',w,m:m||'calm',x:s.slice(i+1).trim()};
}
/* 畫面 */
let shownBg='';
const setBg=k=>{$('bg').className=$('title').hidden&&!BGIMG.includes(k)?'soft':'';if(k!==shownBg){$('bg').innerHTML=scene(k);shownBg=k;wake()}};
const show=id=>{for(const k of['title','play','map','end'])$(k).hidden=k!==id;$('bar').hidden=id==='title';for(const b of['bAuto','bSkip','bSave'])$(b).hidden=id==='end'||(id!=='play'&&b!=='bSave')};
let castKey='';
function drawCast(w){
  const key=S.cast.map(c=>c+(S.mood[c]||'calm')).join()+S.mode;
  if(key!==castKey){castKey=key;$('cast').className=S.mode+(S.cast.length>2?' three':'');$('cast').innerHTML=S.cast.map(c=>`<div data-c="${c}">${person(c,S.mood[c]||'calm')}</div>`).join('')}
  for(const e of $('cast').children)e.className=S.cast.length>1&&w&&w!==e.dataset.c?'off':'';
}
const save=()=>{if(S)put('-auto',S)};
function run(isNew=true){
  clearTimeout(timer);
  for(;;){
    const o=S.q[0];
    if(!o)return next(S.then);
    if(o.t==='bg'){S.bg=o.v[0];S.mode='';if(S.cast.length)S.cast=[]}
    else if(o.t==='cast'){S.cast=o.v;S.mode=''}
    else if(o.t==='pair'){S.cast=['rin',o.v[0]];S.mode='pair';S.mood.rin='smile'}
    else if(o.t==='phone'){S.cast=o.v;S.mode='phone';if(isNew&&!skip)SND.sfx('phone')}
    else if(o.t==='clear'){S.cast=[];S.mode=''}
    else if(o.t==='give')apply(effect(o.v.join(' ')).e);
    else if(o.t==='if'){const no=o.v[0][0]==='!',has=S.flags.includes(o.v[0].replace('!',''));S.q.shift();if(has!==no)S.q.unshift(...parse(STORY[o.v[1]]));continue}
    else break;
    S.q.shift();
  }
  S.phase='play';show('play');setBg(S.bg);
  const o=S.q[0];
  $('opts').innerHTML='';$('optT').hidden=o.t!=='ch';$('day').hidden=true;$('box').hidden=false;$('look').className='';tip();$('next').hidden=false;
  if(o.t==='day'){drawCast();$('box').hidden=true;$('day').hidden=false;$('day').textContent=o.x;S.d=o.x.split('　')[0];if(isNew&&!skip)SND.sfx('day');stopType();sched(1500)}
  else if(o.t==='ch'){
    drawCast();$('box').hidden=true;stopType();setSkip(false);
    o.o.forEach((c,i)=>{const b=document.createElement('button');b.textContent=c.x;b.onclick=e=>{e.stopPropagation();pick(i)};$('opts').append(b)});
  }else{
    const w=o.w||'';
    if(w&&(w!=='rin'||S.cast.includes('rin')))S.mood[w]=o.m||'calm';
    if(w==='rin'&&S.mode==='pair')S.mood.rin=o.m==='calm'?'shy':o.m;
    if(w&&w!=='rin'&&!S.cast.includes(w))S.cast=[w];
    drawCast(w);
    $('box').className=w?'':'nar';$('who').hidden=!w;
    if(w){$('who').textContent=PEOPLE[w].n;$('who').style.background=PEOPLE[w].c}
    const me=w==='rin'&&!S.cast.includes('rin');$('me').hidden=!me;if(me)$('me').innerHTML=face('rin',o.m);
    if(isNew){S.log.push([w,o.x]);if(S.log.length>90)S.log.shift()}
    if(o.t==='look'){$('look').className='on';setSkip(false);if(!get('-looked'))tip('按這裡回頭看。不想回頭，就按「繼續」。')}
    type(o.x);
  }
  save();
}
function stopType(){clearInterval(typing);typing=0}
function type(x){
  stopType();full=x;const chars=[...x];let i=0;
  const done=()=>{stopType();$('txt').textContent=x;sched(1100+chars.length*70)};
  if(skip||matchMedia('(prefers-reduced-motion:reduce)').matches)return done();
  $('txt').textContent='';typing=setInterval(()=>{$('txt').textContent=chars.slice(0,++i).join('');if(i>=chars.length)done()},32);
}
function sched(ms){clearTimeout(timer);const t=S.q[0]?.t;if(t==='ch'||t==='look')return;if(skip)timer=setTimeout(adv,60);else if(auto)timer=setTimeout(adv,ms)}
function adv(){
  if(!S||$('play').hidden||S.q[0]?.t==='ch'||$('dlgx').open)return;
  if(typing){stopType();$('txt').textContent=full;sched(900);return}
  S.q.shift();run();
}
// aff：玩家看不到的好感，共同篇用它決定走進誰的篇章。own：在她自己的篇章裡累積的，決定結局
const give=(to,n)=>{for(const g of to==='all'?GIRLS:[to])if(g in S.aff){if(g===S.who)S.own[g]+=n;else if(!S.route)S.aff[g]+=n}};
const apply=e=>{for(const g in e||{})give(g,e[g])};
function pick(i){put('-choice',rec());SND.sfx('pick');const o=S.q.shift().o[i];S.log.push(['rin','（選擇）'+o.x]);if(o.a)give(o.to||S.who,o.a);apply(o.e);if(o.f&&!S.flags.includes(o.f))S.flags.push(o.f);S.q.unshift(...o.r);run()}
const NOBODY=['身後沒有人。','只有自己的影子。','路燈剛剛亮起來。','什麼都沒有。不過，確認過了。'];
function look(){
  const o=S.q[0];
  if(o?.t!=='look'){SND.sfx('none');return tip(NOBODY[Math.random()*NOBODY.length|0],3200)}
  put('-looked',1);
  SND.sfx('look');  stopType();if(S.who in S.looks)S.looks[S.who]++;if(o.e)apply(o.e);else give(S.who||'yako',1);S.q.splice(0,1,...o.r);run();
}
function play(key,then,who=''){S.who=who;S.then=then;S.cast=[];S.mode='';S.mood={};S.q=parse(STORY[key]);
  // 單獨見面時，看似合理卻沒有聽懂她的回答會扣分
  if(/^(mio|akane|tsumugi|reina|ruri|yako)[1-4]$/.test(key))for(const o of S.q)if(o.t==='ch')for(const c of o.o)if(!c.a)c.a=-1;
  if(S.pre){S.q.unshift(...S.pre);S.pre=null}run()}
/* 流程 */
function next(k){
  setSkip(false);
  if(k==='gift')return choose('gift');
  if(k==='flow'){
    const s=FLOW[S.step++];
    if(PICKS[s]){S.pickKey=s;return choose('map')}
    if(s==='lock'){const m=Math.max(...GIRLS.map(g=>S.aff[g])),top=GIRLS.filter(g=>S.aff[g]===m).sort((a,b)=>S.ev[b]-S.ev[a]);S.route=m>=NEED?top[0]:'none';return play('lock_'+S.route,'route')}
    return play(s,'flow');
  }
  if(k==='date'){ // 假日約會結束：把相處的感覺折算成好感，再看有沒有對誰失約
    const g=S.who,o=S.own[g]-(S.before||0);S.who='';S.aff[g]+=o>=5?4:o>=3?3:o>=1?1:-2;
    const f={pick1:'akane',pick2:'ruri'}[S.pickKey];if(S.flags.includes(f)&&g!==f){S.aff[f]-=3;return play('broke_'+f,'flow')}
    return next('flow');
  }
  if(k==='route'){ // 個人篇：還沒見過的場景依序走完，中間是停電的晚上
    const g=S.route;if(g==='none'){if(!S.flags.includes('night')){S.flags.push('night');return play('night','route')}return play('solo','pick')}
    if(S.day===1&&!S.flags.includes('night')){S.flags.push('night');return play('night','route')}
    if(S.ev[g]<3){S.ev[g]++;const d=ROUTE_DAYS[S.day++];S.pre=[{t:'day',x:d},{t:'bg',v:['room']},{t:'phone',v:[g]},{t:'say',w:g,m:'calm',x:INVITE[g][S.ev[g]-1]}];return play(g+S.ev[g],'route',g)}
    S.ev[g]=4;return play(g+4,'gift',g);
  }
  if(/^sweet[12]$/.test(k))return play(S.who+(k==='sweet1'?'A':'B'),k==='sweet1'?'sweet2':'love5',S.who); // 告白之後的日常，不加減好感
  if(/^love[567]$/.test(k))return play(S.who+k[4],k==='love7'?'judge':'love'+(+k[4]+1),S.who);
  if(k==='judge')return S.own[S.who]>=13&&S.looks[S.who]>3?play(S.who+'True','end1',S.who):ending(0);
  if(k==='pick'){S.who='';S.eve=JSON.stringify({...S,eve:null,q:[],log:[]});return choose('eve')}
  if(k.startsWith('end'))return ending(+k.slice(3));
}
function choose(ph){
  S.phase=ph;S.cast=[];show('map');save();$('map').scrollTop=0;
  setBg(ph==='map'?'street':ph==='gift'?'arcade':'snow');
  $('week').innerHTML='';
  // 只有訊息，不顯示好感。哪個人對自己有多在意，要從對話裡自己感覺
  const card=(g,msg)=>`<button class="card" data-g="${g}" style="--c:${PEOPLE[g].c}"><span class="pic">${face(g,'calm')}</span><span class="in"><h3>${PEOPLE[g].n}</h3><small>${PEOPLE[g].job}</small><q>${msg}</q></span></button>`;
  if(ph==='map'){
    [$('mapH').textContent,$('mapP').textContent]=PICKS[S.pickKey];
    $('mapC').innerHTML=GIRLS.map(g=>card(g,'「'+INVITE[g][S.ev[g]]+'」')).join('');
  }else if(ph==='gift'){
    $('mapH').textContent='十二月二十三日　商店街';$('mapP').textContent='明天就是平安夜。只夠買一份禮物。想一想那個人的小習慣。';
    $('mapC').innerHTML=Object.entries(GIFTS).map(([k,[n,d]])=>`<button class="card gift" data-gift="${k}"><h3>${n}</h3><span>${d}</span></button>`).join('');
  }else{
    const g=S.route;$('mapH').textContent='今天晚上，和誰一起過？';$('mapP').textContent=S.gift?`口袋裡放著${GIFTS[S.gift][0]}。`:'教室的燈還亮著。';
    $('mapC').innerHTML=(g in S.aff?card(g,'在校門口的雪裡。'):'')+`<button class="card gift" data-g="all"><h3>回到教室</h3><span>和大家一起。暖氣還開著，飯糰還有十四個。</span></button>`;
  }
}
$('mapC').onclick=e=>{
  const b=e.target.closest('.card');if(!b||b.disabled)return;SND.sfx('pick');const g=b.dataset.g;
  if(S.phase==='gift'){S.gift=b.dataset.gift;return play('eve','pick')}
  if(S.phase==='map'){S.ev[g]++;S.before=S.own[g];return play(g+S.ev[g],'date',g)}
  if(g==='all')return play('together','end3');
  const ok=S.gift===PEOPLE[g].gift;S.own[g]+=ok?2:-1;
  const love=S.own[g]>=7;
  S.mood={};S.who=g;S.then=love?'sweet1':'end2';S.cast=[];S.mode='';
  const main=parse(STORY[g+(love?'Good':'Miss')]);
  // 送禮放在最前面
  const i=main.findIndex(o=>o.t==='pair'||o.t==='cast');
  main.splice(i+1,0,...parse(`: 我把包好的${GIFTS[S.gift][0]}遞給她。\n`+(ok?THANKS[g]:`${g} smile: ${ {mio:'謝謝。我會好好用的。',akane:'喔喔！謝啦！',tsumugi:'謝、謝謝妳。',reina:'……還行。謝了。',ruri:'收件。登記完成。',yako:'哎呀，謝謝呢。'}[g]}`)));
  S.q=main;run();
};
function ending(k){
  const g=k===3?'all':S.who;if(S.phase!=='end')SND.sfx('end');S.phase='end';S.endk=k;show('end');setBg(S.bg);
  if(k===1)found[g+0]=1;found[g+k]=1;put('-ends',found);
  const n=Object.keys(found).length;
  $('eK').textContent=k===3?'大家的結局':PEOPLE[g].n+'　'+KIND[k];$('eN').textContent=k===3?'七個人的教室':ENDS[g][k];
  const why=k===0?(S.looks[g]<4?'有幾次，她還站在妳身後。下次記得每一次都回頭。':'再多懂她一點，故事會走到好幾年後。'):k===2?'有些話，她在等妳問得更仔細一點。':k===3?'沒有誰是多出來的。':'後來，她們一直都在回頭看得見的地方。';
  $('eT').textContent=`${why}　已收集 ${n}／19 個結局。`;$('eEve').hidden=!S.eve;
  const mx=Math.max(6,...GIRLS.map(x=>S.aff[x]));$('eA').open=false;$('eAl').innerHTML=GIRLS.map(x=>`<div><span>${PEOPLE[x].n}</span><i style="--c:${PEOPLE[x].c};--w:${Math.max(0,S.aff[x])/mx*100}%"></i></div>`).join('');save();
}
/* 功能列 */
let toastT;const toast=x=>{$('toast').textContent=x;$('toast').hidden=false;clearTimeout(toastT);toastT=setTimeout(()=>$('toast').hidden=true,2400)};
// 按鈕旁邊的小提示。沒有給時間，就一直留到離開這一句
let tipT;const tip=(x,ms)=>{clearTimeout(tipT);$('tip').hidden=!x;$('tip').textContent=x||'';if(ms)tipT=setTimeout(()=>$('tip').hidden=true,ms)};
const setSkip=v=>{skip=v;$('bSkip').setAttribute('aria-pressed',v)},setAuto=v=>{auto=v;$('bAuto').setAttribute('aria-pressed',v)};
$('bSkip').onclick=()=>{setSkip(!skip);if(skip)adv();else clearTimeout(timer)};
$('bAuto').onclick=()=>{setAuto(!auto);if(auto&&!typing)sched(600);else if(!auto)clearTimeout(timer)};
const open=(h,cls='')=>{SND.sfx('page');$('dlgx').className=cls;setSkip(false);clearTimeout(timer);$('dH').textContent=h;$('dB').innerHTML='';$('dlgx').showModal()};
$('dX').onclick=()=>$('dlgx').close();$('dlgx').onclick=e=>{if(e.target===$('dlgx'))$('dlgx').close()};
$('dlgx').onclose=()=>{if(auto&&S&&!$('play').hidden)sched(900)};
$('bLog').onclick=()=>{open('回顧');for(const[w,x]of S.log){const p=document.createElement('p');if(w){const b=document.createElement('b');b.textContent=PEOPLE[w].n;b.style.color=PEOPLE[w].c;p.append(b)}p.append(x);$('dB').append(p)}$('dlgx').scrollTop=1e6};
const label=s=>{if(!s)return '空的';if(s.v===2)return s.phase==='end'?'結局　'+(s.endk===3?'大家':PEOPLE[s.who].n):s.phase==='map'?PICKS[s.pickKey][0]:s.phase==='gift'?'十二月二十三日':s.phase==='eve'?'平安夜':(s.d||'序章')+(s.route&&PEOPLE[s.route]?'　'+PEOPLE[s.route].n+'篇':'');
  const w=s.who?'　'+PEOPLE[s.who].n:'',t=s.then||'';
  return (s.phase==='end'?'結局':/^(sweet|love|judge|end1)/.test(t)&&s.phase==='play'?(t==='sweet1'?'平安夜':t==='end1'?'幾年後':'交往之後'):s.phase==='eve'||t==='pick'||t.startsWith('end')?'平安夜':s.phase==='gift'?'十二月二十三日':t==='gift'?'十二月二十二日':s.log.length&&!s.day&&s.phase==='play'?'序章':DAYS[Math.min(s.phase==='map'?s.day:Math.max(0,s.day-1),4)])+w};
/* 存檔：一百格，一頁二十格。舊版的三格也讀得到 */
const SLOTS=100,PER=20;let page=Math.min(4,get('-page')||0);
const rec=()=>({s:{...S,log:S.log.slice(-40)},t:Date.now()}),unrec=r=>r&&(r.s?r:{s:r,t:0});
const when=t=>{if(!t)return '';const d=new Date(t),z=n=>String(n).padStart(2,'0');return `${d.getFullYear()}/${z(d.getMonth()+1)}/${z(d.getDate())} ${z(d.getHours())}:${z(d.getMinutes())}`};
const peek=s=>{if(s.phase==='map')return '選擇今天要見誰';if(s.phase==='gift')return '選擇禮物';if(s.phase==='eve')return '選擇平安夜走向誰';if(s.phase==='end')return s.endk===3?'七個人的教室':ENDS[s.who]?.[s.endk]||'';
  const o=s.q?.[0];return o?.t==='ch'?'選項：'+o.o.map(c=>c.x).join('／'):o?.x||''};
function slots(canSave){
  open(canSave?'存檔與讀取':'讀取','wide');const B=$('dB');
  const btn=(p,t,f,off,c='')=>{const b=document.createElement('button');b.type='button';b.textContent=t;b.disabled=!!off;b.className=c;b.onclick=()=>f(b);p.append(b);return b};
  // 會蓋掉或刪掉東西的按鈕，要按兩下
  const twice=(b,t,f)=>{if(b.dataset.sure){return f()}b.dataset.sure=1;const o=b.textContent;b.textContent=t;b.classList.add('sure');setTimeout(()=>{delete b.dataset.sure;b.textContent=o;b.classList.remove('sure')},3000)};
  const load=r=>{SND.sfx('save');$('dlgx').close();resume(r.s)};
  const draw=()=>{
    B.innerHTML='';
    const c=unrec(get('-choice'));if(c){const d=document.createElement('div');d.className='lastch';const p=document.createElement('span');p.textContent='上一個選項　'+peek(c.s).replace('選項：','');d.append(p);btn(d,'回去重選',()=>load(c));B.append(d)}
    const nav=document.createElement('div');nav.className='pages';nav.setAttribute('role','group');nav.setAttribute('aria-label','存檔頁');
    for(let k=0;k<SLOTS/PER;k++){const b=btn(nav,`${k*PER+1}–${(k+1)*PER}`,()=>{page=k;put('-page',k);SND.sfx('page');draw();B.querySelectorAll('.pages button')[k].focus()});b.setAttribute('aria-pressed',k===page)}
    B.append(nav);const io=document.createElement('div');io.className='io';btn(io,'匯出存檔',()=>exportUI(canSave));btn(io,'匯入存檔',()=>importUI(canSave));B.append(io);
    const g=document.createElement('div');g.className='slots';
    for(let i=page*PER+1;i<=(page+1)*PER;i++){
      const r=unrec(get('-slot'+i)),d=document.createElement('div');d.className='slot'+(r?'':' empty');
      if(r?.s.who&&PEOPLE[r.s.who])d.style.setProperty('--c',PEOPLE[r.s.who].c);
      d.innerHTML='<b></b><span class="inf"><strong></strong><em></em><small></small></span><span class="act"></span>';
      d.querySelector('b').textContent=i;d.querySelector('strong').textContent=label(r?.s);if(r){d.querySelector('em').textContent=peek(r.s);d.querySelector('small').textContent=when(r.t)}
      const a=d.lastChild,write=()=>{if(!put('-slot'+i,rec())){toast('存不進去。瀏覽器的空間滿了，或是不讓這個網頁存檔。');return}SND.sfx('save');toast(`存在第 ${i} 格了。`);draw()};
      if(canSave)btn(a,r?'覆蓋':'存檔',b=>r?twice(b,'確定覆蓋？',write):write());
      if(r){btn(a,'讀取',()=>load(r));btn(a,'刪除',b=>twice(b,'確定刪除？',()=>{del('-slot'+i);SND.sfx('none');draw()}),false,'del')}
      g.append(d)}
    B.append(g)};
  draw();
}
/* 匯出與匯入 */
const el=(tag,text,cls)=>{const e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;return e};
const ibtn=(p,t,f,c='sub')=>{const b=el('button',t,c);b.type='button';b.onclick=()=>f(b);p.append(b);return b};
const usedSlots=()=>{const o={};for(let i=1;i<=SLOTS;i++){const x=unrec(get('-slot'+i));if(x)o[i]=x}return o};
const swap=(h)=>{SND.sfx('page');$('dH').textContent=h;$('dB').innerHTML='';$('dlgx').className='io-d';$('dlgx').scrollTop=0;return $('dB')};
const back=(p,cs)=>ibtn(p,'回到存檔',()=>{$('dlgx').close();slots(cs)});
function exportUI(cs){
  const B=swap('匯出存檔'),sl=usedSlots(),n=Object.keys(sl).length,e=Object.keys(found).length;
  B.append(el('p',n||e?`會帶走 ${n} 格存檔和 ${e} 個結局。檔案請自己收好，在別的電腦或瀏覽器按「匯入存檔」就能接著玩。`:'還沒有存檔，也還沒有看過結局，沒有東西可以匯出。'));
  const row=el('div','','row io-r');B.append(row);
  if(n||e){
    const txt=JSON.stringify({game:'december-lookback',version:1,saved:Date.now(),slots:sl,ends:found,auto:get('-auto')});
    ibtn(row,'下載檔案',()=>{const d=new Date,z=x=>String(x).padStart(2,'0'),a=el('a'),u=URL.createObjectURL(new Blob([txt],{type:'application/json'}));a.href=u;a.download=`十二月回頭看-存檔-${d.getFullYear()}${z(d.getMonth()+1)}${z(d.getDate())}.json`;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4e3);SND.sfx('save');msg.textContent='已經開始下載。如果沒有出現檔案，請改用「複製成文字」。'},'main');
    ibtn(row,'複製成文字',async()=>{let ok=false;try{await navigator.clipboard.writeText(txt);ok=true}catch{}
      if(!ok){let t=B.querySelector('textarea');if(!t){t=el('textarea');t.readOnly=true;t.setAttribute('aria-label','存檔文字');t.value=txt;B.append(t)}t.focus();t.select();try{ok=document.execCommand('copy')}catch{}}
      SND.sfx(ok?'save':'none');msg.textContent=ok?'複製好了。貼到記事本或傳給自己，匯入時再貼回來。':'不能自動複製。文字在下面，請全選後自己複製。'});
  }
  back(row,cs);const msg=el('p','','io-m');msg.setAttribute('role','status');B.append(msg);
}
// 檔案可能被改過或壞掉，所以只收認得的內容，其他一律不要
const MOODS=['calm','smile','happy','shy','sad','angry','surprised'];
function checkSave(s,deep=true){
  const bad=()=>{throw 0},str=(x,n=600)=>typeof x==='string'&&x.length<=n?x:bad(),of=(x,l)=>l.includes(x)?x:bad(),int=(x,a,b)=>Number.isInteger(x)&&x>=a&&x<=b?x:bad(),arr=(x,n)=>Array.isArray(x)&&x.length<=n?x:bad();
  if(!s||typeof s!=='object')bad();
  const ALL=Object.keys(PEOPLE),who=x=>of(x,ALL),bgOk=k=>BGIMG.includes(k)||Object.hasOwn(BG,k)?k:bad(),to=x=>of(x,['','all',...GIRLS]);
  const nums=o=>Object.fromEntries(GIRLS.map(k=>[k,int(o?.[k],-999,999)])),eff=o=>Object.fromEntries(GIRLS.filter(k=>Object.hasOwn(o,k)).map(k=>[k,int(o[k],-9,9)])),flag=x=>/^[a-z]{0,12}$/.test(x)?x:bad();
  const item=(o,sub)=>{switch(o?.t){
    case'bg':return{t:'bg',v:[bgOk(o.v?.[0])]};
    case'cast':case'pair':case'phone':return{t:o.t,v:arr(o.v,7).map(who).slice(0)};
    case'clear':return{t:'clear',v:[]};
    case'day':return{t:'day',x:str(o.x)};
    case'give':return{t:'give',v:arr(o.v,8).map(x=>/^[a-z]+[+-]\d$/.test(x)?x:bad())};
    case'if':return/^!?[a-z]+$/.test(o.v?.[0])&&Object.hasOwn(STORY,o.v[1])?{t:'if',v:[o.v[0],o.v[1]]}:bad();
    case'say':return{t:'say',w:of(o.w,['',...ALL]),m:of(o.m||'calm',MOODS),x:str(o.x)};
    case'look':return sub?bad():{t:'look',x:str(o.x),...(o.e?{e:eff(o.e)}:{}),r:arr(o.r,60).map(y=>item(y,true))};
    case'ch':return sub||!arr(o.o,6).length?bad():{t:'ch',o:o.o.map(c=>({x:str(c.x),a:int(c.a,-9,9),to:to(c.to||''),e:eff(c.e||{}),f:flag(c.f||''),r:arr(c.r,60).map(y=>item(y,true))}))};
    default:bad()}};
  const out={phase:of(s.phase,['play','map','gift','eve','end']),q:arr(s.q,400).map(o=>item(o,false)),then:/^(day|flow|date|route|gift|pick|judge|group|cage|night|sweet[12]|love[567]|end[0-3])$/.test(s.then)?s.then:bad(),bg:bgOk(s.bg),cast:arr(s.cast,7).map(who),mood:{},mode:of(s.mode,['','pair','phone']),day:int(s.day,0,DAYS.length),aff:nums(s.aff),ev:nums(s.ev),looks:nums(s.looks),gift:s.gift===''||Object.hasOwn(GIFTS,s.gift)?s.gift:bad(),who:of(s.who,['',...GIRLS]),log:arr(s.log,90).map(l=>[of(l?.[0],['',...ALL]),str(l[1])]),eve:null};
  for(const k of ALL)if(s.mood&&Object.hasOwn(s.mood,k))out.mood[k]=of(s.mood[k],MOODS);
  if(out.phase==='end')out.endk=int(s.endk,0,3);
  if(s.v===2)Object.assign(out,{v:2,step:int(s.step,0,FLOW.length),route:of(s.route,['','none',...GIRLS]),own:nums(s.own),flags:arr(s.flags,20).map(flag),d:str(s.d||'',40),before:int(s.before||0,-999,999),pickKey:s.pickKey&&PICKS[s.pickKey]?s.pickKey:'pick1'});
  if(out.then==='date'&&!out.who||out.then==='route'&&!out.route)bad();
  if(!out.who&&(out.phase==='end'&&out.endk!==3||/^(sweet|love|judge|end[012])/.test(out.then)&&out.phase==='play'))bad();
  if(out.phase==='map'&&out.v!==2&&out.day>=DAYS.length)bad();
  if(s.eve&&deep)out.eve=JSON.stringify(checkSave({...JSON.parse(str(s.eve,2e4)),phase:'eve'},false));
  return out;
}
function readPack(txt){
  const d=JSON.parse(txt.replace(/^\uFEFF/,'').trim());if(d?.game!=='december-lookback'||typeof d.slots!=='object')throw 0;
  const p={slots:{},ends:{},auto:null,bad:0},one=x=>{const u=unrec(x);return{s:checkSave(u.s),t:Number.isFinite(u.t)?u.t:0}};
  for(const k in d.slots){const i=+k;if(!(Number.isInteger(i)&&i>=1&&i<=SLOTS))continue;try{p.slots[i]=one(d.slots[k])}catch{p.bad++}}
  for(const k of[...GIRLS.flatMap(x=>[x+0,x+1,x+2]),'all3'])if(d.ends?.[k])p.ends[k]=1;
  try{if(d.auto)p.auto=checkSave(d.auto)}catch{}
  return p;
}
function importUI(cs){
  const B=swap('匯入存檔');B.append(el('p','選之前匯出的檔案，或是把複製的文字貼在下面。'));
  const f=el('input');f.type='file';f.accept='.json,application/json,text/plain';f.setAttribute('aria-label','存檔檔案');const ta=el('textarea');ta.placeholder='也可以把存檔文字貼在這裡';ta.setAttribute('aria-label','存檔文字');
  const row=el('div','','row io-r'),msg=el('p','','io-m');msg.setAttribute('role','alert');B.append(f,ta,row,msg);
  const go=t=>{let p;try{p=readPack(t)}catch{SND.sfx('none');msg.textContent='讀不懂這份內容。請確認是這個遊戲匯出的檔案，而且文字有完整複製。';return}confirmUI(p,cs)};
  f.onchange=async()=>{const x=f.files[0];f.value='';if(!x)return;if(x.size>2e7){msg.textContent='這個檔案太大了，不是遊戲的存檔。';return}go(await x.text())};
  ibtn(row,'匯入貼上的文字',()=>ta.value.trim()?go(ta.value):(msg.textContent='下面的格子還是空的。'),'main');back(row,cs);
}
function confirmUI(p,cs){
  const B=swap('匯入存檔'),ids=Object.keys(p.slots).map(Number),mine=usedSlots(),hit=ids.filter(i=>mine[i]),free=SLOTS-Object.keys(mine).length,e=Object.keys(p.ends).filter(k=>!found[k]).length;
  B.append(el('p',`這份檔案裡有 ${ids.length} 格存檔。${e?`另外會多 ${e} 個妳還沒收集的結局。`:''}`));
  if(p.bad)B.append(el('p',`有 ${p.bad} 格壞掉了，讀不進來，其他的不受影響。`));
  if(hit.length)B.append(el('p',`其中 ${hit.length} 格的位置已經有存檔：第 ${hit.slice(0,12).join('、')}${hit.length>12?'…':''} 格。`));
  const row=el('div','','row io-r');B.append(row);
  const done=list=>{let n=0,fail=0;for(const[to,x]of list)put('-slot'+to,x)?n++:fail++;Object.assign(found,p.ends);put('-ends',found);if(p.auto&&!get('-auto'))put('-auto',p.auto);
    if(!$('title').hidden)$('cont').hidden=!get('-auto');SND.sfx(fail?'none':'save');$('dlgx').close();if(list[0]){page=Math.floor((list[0][0]-1)/PER);put('-page',page)}slots(cs);toast(fail?`匯入了 ${n} 格，還有 ${fail} 格因為瀏覽器空間不夠，沒有存進去。`:`匯入了 ${n} 格存檔。`)};
  if(!hit.length)ibtn(row,'匯入',()=>done(ids.map(i=>[i,p.slots[i]])),'main');
  else{
    const empty=[];for(let i=1;i<=SLOTS;i++)if(!mine[i]&&!p.slots[i])empty.push(i);
    const keep=ids.map(i=>[mine[i]?empty.shift():i,p.slots[i]]).filter(x=>x[0]);
    if(keep.length===ids.length)ibtn(row,'都保留，重複的放到空格',()=>done(keep),'main');else B.insertBefore(el('p',`空格只剩 ${free} 格，不夠全部保留。`),row);
    ibtn(row,`蓋掉那 ${hit.length} 格`,()=>done(ids.map(i=>[i,p.slots[i]])));
  }
  ibtn(row,'取消',()=>{$('dlgx').close();slots(cs)});
}
$('bSave').onclick=()=>slots(true);$('loadT').onclick=()=>slots(false);
const gallery=()=>{open('結局');const it=[...GIRLS.flatMap(g=>[0,1,2].map(k=>[g+k,ENDS[g][k],PEOPLE[g].n+'　'+KIND[k],PEOPLE[g].c])),['all3','七個人的教室','大家的結局','#c3203a']];
  $('dB').innerHTML=`<div class="gal">${it.map(([k,n,s,c])=>`<div class="${found[k]?'':'no'}" style="--c:${c}"><b>${found[k]?n:'還沒看過'}</b><small>${s}</small></div>`).join('')}</div>`};
$('galT').onclick=$('eGal').onclick=gallery;
$('opB').onclick=()=>playOpening(home);
const begin=()=>{if(!get('-op')){put('-op',1);return playOpening(begin)}SND.bgm();S=fresh();castKey='';play('prologue','flow')};
// 舊版的存檔：照日期接到新的共同篇，已經走進個人篇的就繼續走
function migrate(s){
  if(s.v===2)return s;
  s={...s,v:2,own:{...s.aff},flags:[],route:'',d:'',step:0};
  if(s.phase==='map'||['day','group','cage','night'].includes(s.then)){s.step=[0,3,5,8,9,10][s.day]||0;s.then='flow';if(s.phase==='map'){s.phase='play';s.q=[]}}
  else s.route=s.who||GIRLS.find(g=>s.ev[g]>2)||'none';
  return s;
}
function resume(s){if(!s)return;SND.bgm();S=migrate(s);s=S;castKey='';setAuto(false);if(s.phase==='play')run(false);else if(s.phase==='end')ending(s.endk);else choose(s.phase)}
$('start').onclick=$('eAgain').onclick=begin;$('cont').onclick=()=>resume(get('-auto'));
$('eEve').onclick=()=>{const e=S.eve;S=migrate(JSON.parse(e));S.eve=e;S.who='';choose('eve')};
function home(){stopType();clearTimeout(timer);setSkip(false);setAuto(false);show('title');setBg('key');$('cont').hidden=!get('-auto')}
$('bHome').onclick=home;
const step=()=>{if(S?.q[0]&&S.q[0].t!=='ch')SND.sfx('next');adv()}; // 自己按的才有聲音，自動和快轉沒有
$('look').onclick=e=>{e.stopPropagation();look()};$('next').onclick=e=>{e.stopPropagation();step()};
$('play').onclick=e=>{if(skip)return setSkip(false);if(S.q[0]?.t==='look'&&!typing&&!e.target.closest('#box'))return;step()};
$('optT').onclick=e=>e.stopPropagation();$('optS').onclick=()=>slots(true);
addEventListener('keydown',e=>{if(!$('op').hidden||$('play').hidden||$('dlgx').open)return;if((e.key===' '||e.key==='Enter')&&e.target.tagName!=='BUTTON'){e.preventDefault();step()}
  if(S.q[0]?.t==='ch'&&S.q[0].o[+e.key-1])pick(+e.key-1);if(e.key==='ArrowLeft'||e.key==='b')look()});
/* 音量 */
const slider=(k,name,hint)=>{
  const d=document.createElement('div');d.className='vol';d.innerHTML=`<label for="v-${k}">${name}<small>${hint}</small></label><button type="button" aria-label="${name}小聲一點">−</button><input id="v-${k}" type="range" min="0" max="100" step="1"><button type="button" aria-label="${name}大聲一點">＋</button><output for="v-${k}"></output>`;
  const r=d.querySelector('input'),o=d.querySelector('output'),[m,p]=d.querySelectorAll('button');
  const put1=x=>{x=Math.max(0,Math.min(100,x));r.value=x;o.textContent=x;SND.set(k,x)};
  r.value=SND.v[k];o.textContent=r.value;r.oninput=()=>put1(+r.value);
  const test=()=>{if(k==='sfx')SND.sfx('pick')};r.onchange=test;m.onclick=()=>{put1(+r.value-1);test()};p.onclick=()=>{put1(+r.value+1);test()};
  return d};
const volume=()=>{open('音量');
  const t=document.createElement('label');t.className='tog';t.innerHTML='<input type="checkbox" id="v-on">播放音樂';const c=t.firstChild;c.checked=SND.v.on;c.onchange=()=>SND.set('on',c.checked);
  $('dB').append(slider('music','音樂','背景音樂、開場動畫'),slider('sfx','音效','翻頁、選項、回頭看、鐘聲'),t);SND.bgm()};
$('bVol').onclick=$('volT').onclick=volume;
/* 雪 */
const cv=$('snow'),cx=cv.getContext('2d'),fl=[...Array(70)].map(()=>[Math.random(),Math.random(),1+Math.random()*2.4]);
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
// 只有看得見雪的時候才畫，一秒最多三十張；其他時候整個停下來，不佔顯示卡
let snowing=0,snowAt=0;
const snowOn=()=>(shownBg==='snow'||shownBg==='key')&&$('op').hidden&&!document.hidden&&!$('dlgx').open;
function snow(now=0){
  snowing=0;const on=snowOn();
  if(!on&&(shownBg==='snow'||shownBg==='key')&&$('op').hidden)return; // 開著視窗或切走分頁：畫面停在原地
  if(!on){if(cv.width>1)cv.width=cv.height=1;cv.hidden=true;return}
  if(!still)snowing=requestAnimationFrame(snow);
  if(now-snowAt<32&&!still)return;const dt=Math.min(6,snowAt?(now-snowAt)/16.7:1);snowAt=now;
  cv.hidden=false;const w=cv.clientWidth,h=cv.clientHeight;if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
  cx.clearRect(0,0,w,h);cx.fillStyle='#fff';cx.beginPath();for(const f of fl){f[1]=(f[1]+f[2]*.0006*dt)%1;const x=(f[0]*w+Math.sin(f[1]*9+f[2])*18),y=f[1]*h;cx.moveTo(x+f[2],y);cx.arc(x,y,f[2],0,7)}cx.fill();
}
const wake=()=>{if(!snowing)snowing=requestAnimationFrame(snow)};
document.addEventListener('visibilitychange',wake);$('dlgx').addEventListener('close',wake);addEventListener('resize',wake);new MutationObserver(wake).observe($('op'),{attributes:true,attributeFilter:['hidden']});
$('title').classList.toggle('key',BGIMG.includes('key'));
$('line').innerHTML=['ruri','mio','tsumugi','rin','akane','reina','yako'].map(c=>`<div class="${c==='rin'?'lead':''}">${person(c,'calm',false)}</div>`).join('');
home();
// 標題顯示後，依序把其他背景先載好，換場景時不會閃
addEventListener('load',async()=>{for(const c in SPRITES)for(const m of SPRITES[c]){const i=new Image;i.src=`sprites/${c}-${m}.webp`;await i.decode().catch(()=>{});(window.keep=window.keep||[]).push(i)}for(const k of BGIMG){const i=new Image;i.src=`bg/${k}.webp`;await i.decode().catch(()=>{})}});
window.claude?.hot?.snapshot(()=>({s:$('title').hidden?S:null}));
const boot=d=>{if(d?.s)resume(d.s)};window.claude?.hot?.ready?window.claude.hot.ready(boot):boot(window.claude?.hot?.data);
}
