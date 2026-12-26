// 隨機玩五萬次共同篇，看六個人被選上的機會是不是差不多
const fs=require('fs'),vm=require('vm'),R=__dirname+'/../',G=['mio','akane','tsumugi','reina','ruri','yako'];
const src=fs.readFileSync(R+'game.js','utf8'),P=src.slice(src.indexOf('function parse('),src.indexOf('/* 畫面 */'));
vm.runInThisContext(fs.readFileSync(R+'story.js','utf8')+fs.readFileSync(R+'common.js','utf8')+P+';globalThis.ST=STORY;globalThis.PR=parse;globalThis.EF=effect');
const FL=eval(src.match(/const FLOW=(\[.*?\])/)[1]);const cache={};const q=k=>cache[k]||(cache[k]=PR(ST[k]));
const add=(a,o)=>{for(const g in o.e||{})a[g]+=o.e[g];if(o.a&&o.to==='all')for(const g of G)a[g]+=o.a};
const zero=()=>Object.fromEntries(G.map(g=>[g,0]));
function run(k,a,f,ch,look){for(const o of q(k)){if(o.t==='ch'){const c=ch(o.o,a);add(a,c);if(c.f)f.add(c.f)}else if(o.t==='look'&&look()){if(o.e)add(a,o);else a.yako++}else if(o.t==='give')add(a,EF(o.v.join(' ')));else if(o.t==='if'){const n=o.v[0][0]==='!';if(f.has(o.v[0].replace('!',''))!==n)run(o.v[1],a,f,ch,look)}}}
function game(ch,look,pick,qual){const a=zero(),f=new Set,ev=zero();run('prologue',a,f,ch,look);for(const s of FL){if(s==='lock')break;if(s.startsWith('pick')){const g=pick(a);ev[g]++;a[g]+=qual();const w={pick1:'akane',pick2:'ruri'}[s];if(f.has(w)&&g!==w)a[w]-=3}else run(s,a,f,ch,look)}
  const m=Math.max(...G.map(g=>a[g]));return m>=4?[G.filter(g=>a[g]===m).sort((x,y)=>ev[y]-ev[x])[0],a]:['none',a]}
const rnd=x=>x[Math.random()*x.length|0],T={};const N=50000;for(let i=0;i<N;i++){const[w]=game(rnd,()=>Math.random()<.6,()=>rnd(G),()=>rnd([4,3,1,1,-2]));T[w]=(T[w]||0)+1}
console.log('隨機玩：',Object.fromEntries(Object.entries(T).map(([k,v])=>[k,(v/N*100).toFixed(1)+'%'])));
for(const t of G){const best=(o,a)=>o.reduce((x,y)=>(y.e?.[t]||0)>(x.e?.[t]||0)?y:x);const[w,a]=game(best,()=>true,()=>t,()=>3);const[w0,a0]=game(best,()=>false,()=>rnd(G.filter(x=>x!==t)),()=>1);console.log(t,'一心對她 →',w,a[t],'｜只靠對話、不約她 →',w0,a0[t])}
