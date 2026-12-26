# 在瀏覽器裡把整個遊戲玩很多次：每個人的三種結局、大家的結局、隨機玩，並檢查每一個存檔都能通過匯入檢查
from playwright.sync_api import sync_playwright
import pathlib,re,collections,http.server,threading,functools
R=pathlib.Path(__file__).resolve().parent.parent
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
    def do_GET(s):
        if s.path.split('?')[0]=='/game.js':
            t=(R/'game.js').read_text(encoding='utf-8');a="const save=()=>{if(S)put('-auto',S)};";assert t.count(a)==1
            t=t.replace(a,"window.CHK=0;window.ST=()=>S;const save=()=>{if(S){put('-auto',S);try{checkSave(JSON.parse(JSON.stringify(rec())).s);window.CHK++}catch(e){window.BADS=(window.BADS||[]);if(BADS.length<5)BADS.push(S.phase+' '+S.then+' '+S.who+' '+JSON.stringify(S.q[0]||'').slice(0,120)+' '+e)}}};")
            b=t.encode();s.send_response(200);s.send_header('content-type','text/javascript');s.end_headers();s.wfile.write(b)
        else:super().do_GET()
sv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=str(R)));threading.Thread(target=sv.serve_forever,daemon=True).start()
PLAY="""([target,mode,looks,gift,eve])=>{
 const $=i=>document.getElementById(i),G=['mio','akane','tsumugi','reina','ruri','yako'],GF={mio:'gloves',akane:'scale',tsumugi:'pencil',reina:'calc',ruri:'tape',yako:'hanky'},rnd=n=>Math.random()*n|0;
 ($('end').hidden?$('start'):$('eAgain')).click();let days=[];
 for(let i=0;i<4000;i++){const s=ST();
  if(!$('end').hidden)return{k:s.endk,who:s.who,route:s.route,own:s.own[s.route],looks:s.looks[s.route],aff:s.aff,days,steps:i};
  if(!$('map').hidden){const c=[...document.querySelectorAll('#mapC .card')];let e;
   if(s.phase==='gift'){const g=gift==='good'?GF[s.route]:gift==='bad'?GF[G.find(x=>x!==s.route)]:Object.values(GF)[rnd(6)];e=c.find(x=>x.dataset.gift===g)}
   else if(s.phase==='eve')e=c.find(x=>x.dataset.g===(eve==='all'?'all':s.route))||c[0];
   else e=target?c.find(x=>x.dataset.g===target):c[rnd(c.length)];
   if(!e)return{err:'no card '+s.phase};e.click();continue}
  const o=s.q[0];if(o.t==='day')days.push(o.x);
  if(o.t==='ch'){const v=c=>(c.e?.[target||s.route]||0)+(!c.to&&s.who?c.a||0:0),b=[...document.querySelectorAll('#opts button')];
   let k=mode==='rand'?rnd(o.o.length):o.o.reduce((x,_,j)=>(mode==='best'?v(o.o[j])>v(o.o[x]):v(o.o[j])<v(o.o[x]))?j:x,0);
   if(mode==='mid')k=s.route?o.o.reduce((x,_,j)=>v(o.o[j])<v(o.o[x])?j:x,0):o.o.reduce((x,_,j)=>v(o.o[j])>v(o.o[x])?j:x,0);
   b[k].click();continue}
  if(o.t==='look'&&(looks==='rand'?Math.random()<.6:looks))$('look').click();else if(o.t==='day')$('day').click();else{$('next').click();if(ST().q[0]===o&&$('play').hidden===false)$('next').click()}
 }return{err:'loop '+ST().then}}"""
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome');g=b.new_page(viewport={'width':1200,'height':760});g.on('pageerror',lambda e:print('ERR',e))
    g.emulate_media(reduced_motion='reduce');g.goto(f'http://127.0.0.1:{sv.server_port}/index.html',wait_until='domcontentloaded');g.evaluate("localStorage.setItem('december-lookback-op','1')");g.wait_for_timeout(300)
    K=['戀人','真','錯過','大家']
    for x in ['mio','akane','tsumugi','reina','ruri','yako']:
        out=[]
        for a in ((x,'best',True,'good','x'),(x,'best',False,'good','x'),(x,'mid',False,'bad','x'),(x,'best',True,'good','all')):
            r=g.evaluate(PLAY,list(a));out.append(r.get('err') or f"{K[r['k']]}({r['route']} own{r['own']} 回頭{r['looks']})")
            if a[1]=='best' and a[2] and a[4]=='x' and x=='mio':print('日期',r['days'])
        print(x,out)
    c=collections.Counter();n=300
    for _ in range(n):
        r=g.evaluate(PLAY,[None,'rand','rand','rand','x']);c[r.get('err') or (r['route'],K[r['k']])]+=1
    print('隨機玩',n,'次');[print('  ',k,v) for k,v in sorted(c.items(),key=str)]
    print('存檔檢查',g.evaluate('CHK'),'壞的',g.evaluate('window.BADS||[]'));b.close()
