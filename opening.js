/* 開場動畫：每個鏡頭 [秒數, 畫面]。配樂用程式即時合成，和鏡頭同一個拍子 */
const OP_BEAT=.5; // 120 BPM
const opBg=(k,o=.35)=>`<div class="op-bg">${scene(k)}</div><div class="op-dim" style="--o:${o}"></div>`;
const OP_MOOD={rin:'calm',mio:'sad',akane:'happy',tsumugi:'shy',reina:'angry',ruri:'calm',yako:'smile'};
const opGirl=(id,k,line,i)=>[3.5*OP_BEAT,`<div class="shot" style="--c:${PEOPLE[id].c};--s:${i%2?-1:1};--d:2s">${opBg(k,.12)}<div class="op-band"></div><div class="op-p">${person(id,OP_MOOD[id],false)}</div><div class="op-n ${i%2?'r':'l'}"><b>${PEOPLE[id].n}</b><span>${line}</span></div><div class="op-w" style="animation-duration:.22s"></div></div>`];
const opSay=(k,o,x,d)=>[d,`<div class="shot" style="--s:1;--d:${d}s">${opBg(k,o)}<p class="op-say">${x}</p></div>`];
const opShots=()=>[
  opSay('stairs',.45,'十年前，我聽見了身後的聲音。',4),
  opSay('stairs',.8,'我沒有停下來。',3),
  opSay('street',.4,'二十二歲的十二月，我想回頭看看。',4),
  opGirl('rin','oldschool','「等一下。我一個人，不夠。」',0),
  opGirl('mio','roof','「沒關係……是假的。」',1),
  opGirl('akane','track','「零到十，痛幾分？」',2),
  opGirl('tsumugi','books','「這一段，可以寫嗎？」',3),
  opGirl('reina','market','「才不是擔心妳。」',4),
  opGirl('ruri','archive','「不剪。因為那裡面有人在。」',5),
  opGirl('yako','balcony','「還沒有原諒喔。」',6),
  [3.75,`<div class="shot" style="--s:-1;--d:4s">${opBg('snow',.1)}<div class="op-all">${['ruri','mio','tsumugi','rin','akane','reina','yako'].map((c,i)=>`<div class="${c==='rin'?'lead':''}" style="--i:${Math.abs(i-3)}">${person(c,'smile',false)}</div>`).join('')}</div><div class="op-w"></div></div>`],
  [6,`<div class="shot" style="--s:1;--d:8s">${opBg('key',BGIMG.includes('key')?.06:.4)}<h2 class="op-t ${BGIMG.includes('key')?'key':''}">${[...'十二月，回頭看'].map((c,i)=>`<i style="--i:${i}">${c}</i>`).join('')}</h2><div class="op-w"></div></div>`]
];
let opAC;
function opMusic(total){ // 回傳音量節點，方便靜音與淡出
  const A=opAC,out=A.createGain(),t0=A.currentTime+.08;out.gain.value=.9;out.connect(SND.bus.music);
  const dl=A.createDelay(),fb=A.createGain(),wet=A.createGain();dl.delayTime.value=.375;fb.gain.value=.32;wet.gain.value=.28;dl.connect(fb).connect(dl);dl.connect(wet).connect(out);
  const tone=(t,s,v,l,type='triangle')=>{const o=A.createOscillator(),g=A.createGain(),x=t0+t;o.type=type;o.frequency.value=261.63*2**(s/12);g.gain.setValueAtTime(0,x);g.gain.linearRampToValueAtTime(v,x+.012);g.gain.exponentialRampToValueAtTime(.0005,x+l);o.connect(g);g.connect(out);g.connect(dl);o.start(x);o.stop(x+l+.05)};
  const nb=A.createBuffer(1,A.sampleRate*.3,A.sampleRate),nd=nb.getChannelData(0);for(let i=0;i<nd.length;i++)nd[i]=Math.random()*2-1;
  const noise=(t,v,l,f)=>{const n=A.createBufferSource(),q=A.createBiquadFilter(),g=A.createGain(),x=t0+t;n.buffer=nb;q.type='highpass';q.frequency.value=f;g.gain.setValueAtTime(v,x);g.gain.exponentialRampToValueAtTime(.0005,x+l);n.connect(q).connect(g).connect(out);n.start(x);n.stop(x+l)};
  const kick=t=>{const o=A.createOscillator(),g=A.createGain(),x=t0+t;o.frequency.setValueAtTime(130,x);o.frequency.exponentialRampToValueAtTime(44,x+.13);g.gain.setValueAtTime(.32,x);g.gain.exponentialRampToValueAtTime(.001,x+.24);o.connect(g).connect(out);o.start(x);o.stop(x+.26)};
  // 前奏 0–11 秒：只有鋼琴
  [[0,9],[1,12],[2,16],[3,14],[4,12],[5.5,7],[7,5],[7.5,9],[8,12],[8.5,16],[9,17],[9.5,16],[10,14],[10.5,19]].forEach(([t,s])=>tone(t,s,.13,2.2));
  [[0,-15],[2,-19],[4,-12],[7,-19],[9,-17]].forEach(([t,s])=>{tone(t,s,.12,3,'sine');tone(t,s+7,.06,3,'sine')});
  // 主題 11 秒之後：F–G–Em–Am
  const ch=[[-7,0,4,9],[-5,2,7,11],[-8,-1,4,7],[-3,0,4,9]],mel=[16,,19,21,,19,16,14,,14,16,19,,16,14,,,11,14,16,,19,16,,21,,24,23,21,19,,16];
  const end=total-6;let k=0;
  for(let t=11;t<end;t+=.25,k++){const c=ch[(k>>3)%4];tone(t,c[[0,2,1,3,2,1,3,2][k%8]]+12,.042,.5);if(k%8===0){tone(t,c[0]-12,.17,1.7,'sine');c.forEach(s=>tone(t,s,.035,1.8,'sawtooth'))}
    if(k%4===0)kick(t);if(k%4===2)noise(t,.05,.09,6500);if(k%8===4)noise(t,.09,.17,1800);const m=mel[k%32];if(m!=null)tone(t,m,.1,.7)}
  // 標題：收在大調和弦
  noise(end,.12,.29,3000);[-12,-5,0,4,7,11,16].forEach((s,i)=>tone(end+i*.09,s,.1,5));[[.9,19],[1.4,21],[1.9,24],[2.6,28]].forEach(([t,s])=>tone(end+t,s,.09,3));
  return out;
}
function playOpening(done){
  const $=i=>document.getElementById(i),shots=opShots(),total=shots.reduce((a,s)=>a+s[0],0),timers=[];let out=null,raf=0,over=false,mute=$('opM').getAttribute('aria-pressed')==='false';
  const setMute=()=>{$('opM').setAttribute('aria-pressed',!mute);$('opM').textContent='聲音：'+(mute?'關':'開');if(out)out.gain.setTargetAtTime(mute?0:.9,opAC.currentTime,.05)};
  const finish=()=>{if(over)return;over=true;timers.forEach(clearTimeout);cancelAnimationFrame(raf);removeEventListener('keydown',key);if(out){const o=out;o.gain.setTargetAtTime(0,opAC.currentTime,.25);setTimeout(()=>o.disconnect(),1500)}$('op').hidden=true;$('opV').innerHTML='';setTimeout(()=>{if($('op').hidden)SND.hold(false)},900);done()};
  const key=e=>{if(e.key==='Escape'){e.preventDefault();finish()}};
  addEventListener('keydown',key);$('opX').onclick=finish;$('opM').onclick=()=>{mute=!mute;setMute()};
  $('opV').innerHTML='';$('op').hidden=false;$('opX').focus({preventScroll:true});
  opAC=SND.ctx();SND.hold(true);
  // 圖片先載好再開始，最多等五秒
  const ims=[...new Set(shots.flatMap(s=>[...s[1].matchAll(/src="([^"]+)"/g)].map(m=>m[1])))].map(u=>{const i=new Image;i.src=u;return i.decode().catch(()=>{})});
  Promise.race([Promise.all(ims),new Promise(r=>setTimeout(r,5000))]).then(()=>{
    if(over)return;
    if(opAC)try{out=opMusic(total);if(mute)out.gain.value=0}catch{}
    let t=0;for(const[d,h]of shots){timers.push(setTimeout(()=>$('opV').innerHTML=h,t*1000));t+=d}timers.push(setTimeout(finish,t*1000));
    const c=$('opS'),x=c.getContext('2d'),f=[...Array(60)].map(()=>[Math.random(),Math.random(),1+Math.random()*2.6]);
    if(!matchMedia('(prefers-reduced-motion:reduce)').matches)(function snow(){const w=c.width=c.clientWidth,h=c.height=c.clientHeight;x.fillStyle='#ffffffd0';x.beginPath();for(const p of f){p[1]=(p[1]+p[2]*.0011)%1;const a=p[0]*w+Math.sin(p[1]*8+p[2])*22,b=p[1]*h;x.moveTo(a+p[2],b);x.arc(a,b,p[2],0,7)}x.fill();raf=requestAnimationFrame(snow)})();
  });
}
