{
const $=i=>document.getElementById(i),GIRLS=['mio','akane','tsumugi','reina','ruri','yako'];
const DAYS=['十二月二日','十二月七日','十二月十四日','十二月十七日','十二月二十一日'];
const ENDS={mio:['有關係','南方的十二月','春天的信'],akane:['沒有風','零到十','第一個客人的位子'],tsumugi:['截稿日','給蝴蝶結是紅色的人','還沒寫好'],reina:['陳述書','期限欄','十一點四十分'],ruri:['十一秒','還沒有完','樣本不足'],yako:['猜謎時間','凜','左邊的腳印']};
const KIND=['戀人結局','真結局','錯過'];
const THANKS={mio:'mio shy: 好長……整個手都可以藏進來。凜，妳一直都有在看呢。',akane:'akane surprised: 秤！……這是在說我的飯糰吧！絕對是吧！！我會用的！！',tsumugi:'tsumugi happy: 十、十二枝……。可以寫不出來十二次了。謝、謝謝妳。',reina:'reina shy: ……按鍵很好按。才、才不是因為妳送的才這麼說。',ruri:'ruri surprised: 空白的……。確認。第一卷要錄什麼，已經決定了。',yako:'yako surprised: ……淡紫色的，還有葉子。……御堂同學，這種時候應該先預告喔。會來不及說笑話呢。'};
/* 存取 */
const KEY='december-lookback';
const get=k=>{try{return JSON.parse(localStorage.getItem(KEY+k))}catch{return null}},put=(k,v)=>{try{localStorage.setItem(KEY+k,JSON.stringify(v));return true}catch{return false}},del=k=>{try{localStorage.removeItem(KEY+k)}catch{}};
let S=null,found=get('-ends')||{},auto=false,skip=false,typing=0,timer=0,full='';
const fresh=()=>({phase:'play',q:[],then:'day',bg:'stairs',cast:[],mood:{},mode:'',day:0,aff:Object.fromEntries(GIRLS.map(g=>[g,0])),ev:Object.fromEntries(GIRLS.map(g=>[g,0])),looks:Object.fromEntries(GIRLS.map(g=>[g,0])),gift:'',who:'',log:[],eve:null});
/* 劇本解析 */
function parse(src){
  const out=[];let ch=null,sub=null;
  for(const raw of src.split('\n')){
    if(!raw.trim())continue;
    const ind=raw.startsWith('  '),s=raw.trim();
    if(ind&&sub){sub.push(line(s));continue}
    if(s[0]==='?'){const[x,a]=s.slice(1).split('|'),[n,to]=a.trim().split(' ');if(!ch)out.push(ch={t:'ch',o:[]});ch.o.push({x:x.trim(),a:+n,to:to||'',r:sub=[]});continue}
    ch=null;sub=null;
    if(s[0]==='<'){const l={t:'look',x:s.slice(1).trim(),r:sub=[]};out.push(l);continue}
    out.push(line(s));
  }
  return out;
}
function line(s){
  if(s[0]==='@'){const[c,...v]=s.slice(1).split(' ');return{t:c,v}}
  if(s[0]==='#')return{t:'day',x:s.slice(1).trim()};
  if(s[0]===':')return{t:'say',w:'',x:s.slice(1).trim()};
  const i=s.indexOf(':'),[w,m]=s.slice(0,i).split(' ');return{t:'say',w,m:m||'calm',x:s.slice(i+1).trim()};
}
/* 畫面 */
let shownBg='';
const setBg=k=>{$('bg').className=$('title').hidden&&!BGIMG.includes(k)?'soft':'';if(k!==shownBg){$('bg').innerHTML=scene(k);shownBg=k}};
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
    else break;
    S.q.shift();
  }
  S.phase='play';show('play');setBg(S.bg);
  const o=S.q[0];
  $('opts').innerHTML='';$('optT').hidden=o.t!=='ch';$('day').hidden=true;$('box').hidden=false;$('look').className='';tip();$('next').hidden=false;
  if(o.t==='day'){drawCast();$('box').hidden=true;$('day').hidden=false;$('day').textContent=o.x;if(isNew&&!skip)SND.sfx('day');stopType();sched(1500)}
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
const give=(to,n)=>{for(const g of to==='all'?GIRLS:[to])if(g in S.aff)S.aff[g]+=n};
function pick(i){put('-choice',rec());SND.sfx('pick');const o=S.q.shift().o[i];S.log.push(['rin','（選擇）'+o.x]);if(o.a)give(o.to||S.who,o.a);S.q.unshift(...o.r);run()}
const NOBODY=['身後沒有人。','只有自己的影子。','路燈剛剛亮起來。','什麼都沒有。不過，確認過了。'];
function look(){
  const o=S.q[0];
  if(o?.t!=='look'){SND.sfx('none');return tip(NOBODY[Math.random()*NOBODY.length|0],3200)}
  put('-looked',1);
  SND.sfx('look');  stopType();if(S.who in S.looks)S.looks[S.who]++;give(S.who||'yako',1);S.q.splice(0,1,...o.r);run();
}
function play(key,then,who=''){S.who=who;S.then=then;S.cast=[];S.mode='';S.mood={};S.q=parse(STORY[key]);run()}
/* 流程 */
function next(k){
  setSkip(false);
  if(k==='gift')return choose('gift');
  if(k==='day'){if(S.day<DAYS.length)return choose('map');const d=GIRLS.find(x=>S.ev[x]>2);return d?play(d+'4','gift',d):play('solo','gift')}
  if(/^love[567]$/.test(k))return play(S.who+k[4],k==='love7'?'judge':'love'+(+k[4]+1),S.who);
  if(k==='judge')return S.aff[S.who]>=13&&S.looks[S.who]>3?play(S.who+'True','end1',S.who):ending(0);
  if(k==='group'||k==='cage'||k==='night')return play(k,'day');
  if(k==='pick'){S.eve=JSON.stringify({...S,eve:null,q:[],log:[]});return choose('eve')}
  if(k.startsWith('end'))return ending(+k.slice(3));
}
function choose(ph){
  S.phase=ph;S.cast=[];show('map');save();$('map').scrollTop=0;
  setBg(ph==='map'?'street':ph==='gift'?'arcade':'snow');
  $('week').innerHTML=DAYS.map((_,i)=>`<i class="${i<S.day?'d':i===S.day?'n':''}"></i>`).join('')+`<i class="${ph==='gift'?'n':ph==='eve'?'d':''}"></i><i class="${ph==='eve'?'n':''}"></i>`;
  const card=(g,msg,off)=>`<button class="card" data-g="${g}" style="--c:${PEOPLE[g].c}" ${off?'disabled':''}><span class="pic">${face(g,S.aff[g]>=6?'shy':S.aff[g]>=3?'smile':'calm')}</span><span class="in"><h3>${PEOPLE[g].n}</h3><small>${PEOPLE[g].job}</small><q>${msg}</q><small>見過 ${S.ev[g]} 次</small><span class="hp" role="img" aria-label="好感 ${Math.min(100,S.aff[g]*8)}%"><i style="width:${Math.min(100,S.aff[g]*8)}%"></i></span></span></button>`;
  if(ph==='map'){
    $('mapH').textContent=DAYS[S.day]+'　下班後';
    $('mapP').textContent=`手機裡有幾則訊息。平安夜以前，還有 ${DAYS.length-S.day} 個晚上。${S.day===0?'每個人最多見三次面，見滿三次才來得及好好說出口。':''}`;
    $('mapC').innerHTML=GIRLS.map(g=>card(g,S.ev[g]>2?'「平安夜見。」':'「'+INVITE[g][S.ev[g]]+'」',S.ev[g]>2)).join('');
  }else if(ph==='gift'){
    $('mapH').textContent='十二月二十三日　商店街';$('mapP').textContent='明天就是平安夜。只夠買一份禮物。想一想那個人的小習慣。';
    $('mapC').innerHTML=Object.entries(GIFTS).map(([k,[n,d]])=>`<button class="card gift" data-gift="${k}"><h3>${n}</h3><span>${d}</span></button>`).join('');
  }else{
    $('mapH').textContent='今晚，走向誰？';$('mapP').textContent=`口袋裡放著${GIFTS[S.gift][0]}。見過兩次面以上的人，會在校門口等一下子。`;
    $('mapC').innerHTML=GIRLS.filter(g=>S.ev[g]>1).map(g=>card(g,'在校門口的雪裡。')).join('')+`<button class="card gift" data-g="all"><h3>回到教室</h3><span>和大家一起。暖氣還開著，飯糰還有十四個。</span></button>`;
  }
}
$('mapC').onclick=e=>{
  const b=e.target.closest('.card');if(!b||b.disabled)return;SND.sfx('pick');const g=b.dataset.g;
  if(S.phase==='gift'){S.gift=b.dataset.gift;return play('eve','pick')}
  if(S.phase==='map'){S.ev[g]++;S.day++;return play(g+S.ev[g],({1:'cage',2:'group',4:'night'})[S.day]||'day',g)}
  if(g==='all')return play('together','end3');
  const ok=S.gift===PEOPLE[g].gift;if(ok)S.aff[g]+=2;
  const love=S.ev[g]>2&&S.aff[g]>=7;
  S.mood={};S.who=g;S.then=love?'love5':'end2';S.cast=[];S.mode='';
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
  const why=k===0?(S.looks[g]<4?'有幾次，她還站在妳身後。下次記得每一次都回頭。':'再多懂她一點，故事會走到好幾年後。'):k===2?(S.ev[g]<3?'還差一次見面。三次，才來得及說出口。':'有些話，她在等妳問得更仔細一點。'):k===3?'沒有誰是多出來的。':'後來，她們一直都在回頭看得見的地方。';
  $('eT').textContent=`${why}　已收集 ${n}／19 個結局。`;$('eEve').hidden=!S.eve;save();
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
const label=s=>{if(!s)return '空的';const w=s.who?'　'+PEOPLE[s.who].n:'',t=s.then||'';
  return (s.phase==='end'?'結局':/^(love|judge|end1)/.test(t)&&s.phase==='play'?(t==='love5'?'平安夜':t==='end1'?'幾年後':'交往之後'):s.phase==='eve'||t==='pick'||t.startsWith('end')?'平安夜':s.phase==='gift'?'十二月二十三日':t==='gift'?'十二月二十二日':s.log.length&&!s.day&&s.phase==='play'?'序章':DAYS[Math.min(s.phase==='map'?s.day:Math.max(0,s.day-1),4)])+w};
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
    B.append(nav);const g=document.createElement('div');g.className='slots';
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
$('bSave').onclick=()=>slots(true);$('loadT').onclick=()=>slots(false);
const gallery=()=>{open('結局');const it=[...GIRLS.flatMap(g=>[0,1,2].map(k=>[g+k,ENDS[g][k],PEOPLE[g].n+'　'+KIND[k],PEOPLE[g].c])),['all3','七個人的教室','大家的結局','#c3203a']];
  $('dB').innerHTML=`<div class="gal">${it.map(([k,n,s,c])=>`<div class="${found[k]?'':'no'}" style="--c:${c}"><b>${found[k]?n:'還沒看過'}</b><small>${s}</small></div>`).join('')}</div>`};
$('galT').onclick=$('eGal').onclick=gallery;
$('opB').onclick=()=>playOpening(home);
const begin=()=>{if(!get('-op')){put('-op',1);return playOpening(begin)}SND.bgm();S=fresh();castKey='';play('prologue','day')};
function resume(s){if(!s)return;SND.bgm();S=s;castKey='';setAuto(false);if(s.phase==='play')run(false);else if(s.phase==='end')ending(s.endk);else choose(s.phase)}
$('start').onclick=$('eAgain').onclick=begin;$('cont').onclick=()=>resume(get('-auto'));
$('eEve').onclick=()=>{const e=S.eve;S=JSON.parse(e);S.eve=e;S.who='';choose('eve')};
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
function snow(){
  const on=(shownBg==='snow'||shownBg==='key')&&$('op').hidden,w=cv.clientWidth,h=cv.clientHeight;if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
  cx.clearRect(0,0,w,h);if(on){cx.fillStyle='#fff';cx.beginPath();for(const f of fl){f[1]=(f[1]+f[2]*.0006)%1;const x=(f[0]*w+Math.sin(f[1]*9+f[2])*18),y=f[1]*h;cx.moveTo(x+f[2],y);cx.arc(x,y,f[2],0,7)}cx.fill()}
  if(!still)requestAnimationFrame(snow);
}
$('title').classList.toggle('key',BGIMG.includes('key'));
$('line').innerHTML=['ruri','mio','tsumugi','rin','akane','reina','yako'].map(c=>`<div class="${c==='rin'?'lead':''}">${person(c,'calm',false)}</div>`).join('');
home();snow();
// 標題顯示後，依序把其他背景先載好，換場景時不會閃
addEventListener('load',async()=>{for(const c in SPRITES)for(const m of SPRITES[c]){const i=new Image;i.src=`sprites/${c}-${m}.webp`;await i.decode().catch(()=>{});(window.keep=window.keep||[]).push(i)}for(const k of BGIMG){const i=new Image;i.src=`bg/${k}.webp`;await i.decode().catch(()=>{})}});
window.claude?.hot?.snapshot(()=>({s:$('title').hidden?S:null}));
const boot=d=>{if(d?.s)resume(d.s)};window.claude?.hot?.ready?window.claude.hot.ready(boot):boot(window.claude?.hot?.data);
}
