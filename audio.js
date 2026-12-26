/* 聲音：音樂和音效各走一條，音量分開記住 */
const SND=(()=>{
  const K='december-lookback-vol';let v={music:70,sfx:70,on:true},ac=null,bus={},timer=0,n=0,held=false,last={};
  try{const o=JSON.parse(localStorage.getItem(K));if(o)for(const k in v)if(typeof o[k]===typeof v[k])v[k]=o[k]}catch{}
  const keep=()=>{try{localStorage.setItem(K,JSON.stringify(v))}catch{}};
  // 滑桿的每一格聽起來要差不多大，所以用曲線；70 是原本的音量
  const lv=x=>x<=0?0:(x/70)**1.6;
  const apply=()=>{if(ac){bus.music.gain.setTargetAtTime(v.on?lv(v.music):0,ac.currentTime,.03);bus.sfx.gain.setTargetAtTime(lv(v.sfx),ac.currentTime,.03)}};
  function ctx(){
    try{
      if(!ac){ac=new AudioContext();const lim=ac.createDynamicsCompressor();lim.threshold.value=-8;lim.ratio.value=12;lim.connect(ac.destination);
        for(const k of['music','sfx']){bus[k]=ac.createGain();bus[k].gain.value=k==='music'&&!v.on?0:lv(v[k]);bus[k].connect(lim)}}
      if(ac.state!=='running')ac.resume();
    }catch{return null}
    return ac;
  }
  const tone=(to,at,s,vol,len,type='triangle',slide=0)=>{const t=ac.currentTime+.02+at,o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(261.63*2**(s/12),t);if(slide)o.frequency.exponentialRampToValueAtTime(261.63*2**((s+slide)/12),t+len);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+Math.min(.012,len/4));g.gain.exponentialRampToValueAtTime(.0004,t+len);o.connect(g).connect(to);o.start(t);o.stop(t+len+.02)};
  let nb;const hiss=(at,vol,len,f)=>{if(!nb){nb=ac.createBuffer(1,ac.sampleRate*.5,ac.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}const t=ac.currentTime+.02+at,s=ac.createBufferSource(),q=ac.createBiquadFilter(),g=ac.createGain();s.buffer=nb;q.type='bandpass';q.frequency.value=f;q.Q.value=.8;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+len*.3);g.gain.exponentialRampToValueAtTime(.0004,t+len);s.connect(q).connect(g).connect(bus.sfx);s.start(t);s.stop(t+len)};
  const FX={
    next:()=>tone(bus.sfx,0,19,.05,.07,'sine'),                                   // 翻到下一句
    pick:()=>{tone(bus.sfx,0,12,.1,.16);tone(bus.sfx,.07,19,.1,.3)},              // 選好了
    look:()=>[[0,24],[.09,28],[.18,31],[.3,36]].forEach(([t,s])=>tone(bus.sfx,t,s,.08,.9,'sine')), // 回頭看：鈴聲
    none:()=>tone(bus.sfx,0,5,.07,.16,'sine',-3),                                 // 身後沒有人
    day:()=>{tone(bus.sfx,0,-12,.13,2.4,'sine');tone(bus.sfx,0,0,.05,2,'sine');tone(bus.sfx,0,7.2,.03,1.5,'sine')}, // 日期：遠處的鐘
    phone:()=>[0,.13,.42,.55].forEach(t=>tone(bus.sfx,t,-14,.09,.1,'square')),    // 手機震動
    page:()=>hiss(0,.16,.22,2600),                                                // 打開視窗、換頁
    save:()=>[[0,12],[.08,16],[.16,19]].forEach(([t,s])=>tone(bus.sfx,t,s,.09,.35)),
    end:()=>[[0,0],[.16,4],[.32,7],[.48,12],[.72,16]].forEach(([t,s])=>tone(bus.sfx,t,s,.09,1.8))
  };
  const sfx=k=>{if(!v.sfx||!FX[k]||!ctx())return;const t=performance.now();if(t-(last[k]||-1e4)<70)return;last[k]=t;try{FX[k]()}catch{}};
  /* 背景音樂：很輕的音樂盒 */
  const ch=[[0,7,16,19],[-3,4,12,16],[-7,5,9,17],[-5,2,11,14]],mel=[24,,28,31,,28,26,,24,,23,19,,,21,,24,,,28,26,,23,,];
  const step=()=>{if(document.hidden||held)return;const c=ch[(n>>3)%4];tone(bus.music,0,c[[0,1,2,3,2,1,2,1][n%8]]-(n%8?0:12),.035,1.6);const m=mel[n%mel.length];if(m!=null&&(n>>5)%2)tone(bus.music,0,m,.03,2.2);n++};
  const bgm=()=>{if(!timer&&v.on&&v.music&&ctx())timer=setInterval(step,360)};
  return{ctx,sfx,bgm,get bus(){return bus},get v(){return{...v}},hold(h){held=h},
    set(k,x){v[k]=x;keep();if(k!=='sfx'&&(!v.on||!v.music)){clearInterval(timer);timer=0}else bgm();apply()}};
})();
