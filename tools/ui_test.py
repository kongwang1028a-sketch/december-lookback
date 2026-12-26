# 音量、一百格存檔、選項存檔
from playwright.sync_api import sync_playwright
import pathlib,os,json
R=pathlib.Path(__file__).resolve().parent.parent;os.makedirs(R/'shots',exist_ok=True);U=R.as_uri()+'/index.html'
def ok(n,c): print('OK ' if c else 'BAD',n)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome')
    for tag,w,h in(('d',1200,760),('m',390,800)):
        g=b.new_page(viewport={'width':w,'height':h});g.on('pageerror',lambda e:print('ERR',e));g.goto(U,wait_until='domcontentloaded')
        g.evaluate("localStorage.setItem('december-lookback-op','1')");g.wait_for_timeout(500);g.screenshot(path=str(R/f'shots/{tag}-title.png'))
        g.click('#start')
        for _ in range(60):
            if g.evaluate("document.getElementById('look').className==='on'"):break
            g.evaluate("document.getElementById('next').click()")
        g.wait_for_timeout(4000);g.screenshot(path=str(R/f'shots/{tag}-tip.png'));ok('回頭看提示四秒後還在',g.is_visible('#tip'))
        q=g.evaluate("(()=>{const r=i=>document.getElementById(i).getBoundingClientRect(),a=r('look'),b=r('tip'),c=r('next');return[b.left-a.right,c.left-b.right]})()");ok('提示緊貼按鈕，沒有蓋到「繼續」',0<q[0]<30 and q[1]>=0)
        g.evaluate("document.getElementById('look').click()");ok('按了就收起來',not g.is_visible('#tip'))
        for _ in range(200):
            if g.evaluate("document.querySelectorAll('#opts button').length"):break
            g.evaluate("document.getElementById('next').click()")
        first=g.inner_text('#opts');g.wait_for_timeout(300);g.screenshot(path=str(R/f'shots/{tag}-choice.png'))
        g.click('#optS');ok('一頁二十格',g.locator('.slot').count()==20);ok('五頁',g.locator('.pages button').count()==5)
        g.locator('.pages button').nth(4).click();ok('最後一格是 100',g.locator('.slot>b').last.inner_text()=='100')
        g.locator('.slot').last.get_by_text('存檔').click();g.wait_for_timeout(200);ok('存進第 100 格','選項' in g.locator('.slot em').last.inner_text())
        g.locator('.pages button').nth(0).click();g.locator('.slot').nth(1).get_by_text('存檔').click();g.wait_for_timeout(200);g.screenshot(path=str(R/f'shots/{tag}-slots.png'))
        g.locator('.slot').nth(1).get_by_text('覆蓋').click();ok('覆蓋要按兩下',g.get_by_text('確定覆蓋？').count()==1)
        g.click('#dX');g.locator('#opts button').first.click();g.wait_for_timeout(200);ok('選了之後離開選項',g.inner_text('#opts')!=first)
        g.click('#bSave');g.locator('.slot').nth(1).get_by_text('讀取').click();g.wait_for_timeout(200);ok('讀取回到同一個選項',g.inner_text('#opts')==first)
        g.locator('#opts button').nth(1).click();g.click('#bSave');g.get_by_text('回去重選').click();g.wait_for_timeout(200);ok('回去重選',g.inner_text('#opts')==first)
        g.click('#bVol');g.wait_for_timeout(200);g.locator('#v-music').fill('33');g.locator('#v-sfx').fill('81');g.locator('.vol button').nth(3).click();g.screenshot(path=str(R/f'shots/{tag}-vol.png'))
        g.wait_for_timeout(250);v=g.evaluate("({...SND.v,m:SND.bus.music.gain.value,s:SND.bus.sfx.gain.value})");print(v);ok('音樂與音效分開',v['music']==33 and v['sfx']==82 and v['m']<v['s'])
        g.uncheck('#v-on');g.wait_for_timeout(300);v=g.evaluate("({m:SND.bus.music.gain.value,s:SND.bus.sfx.gain.value})");ok('關音樂，音效還在',v['m']<.01 and v['s']>1)
        g.evaluate("""()=>{const r=localStorage.getItem('december-lookback-slot2');for(let i=1;i<=100;i++)localStorage.setItem('december-lookback-slot'+i,r.padEnd(26000));localStorage.setItem('december-lookback-slot3',JSON.stringify(JSON.parse(r).s))}""")
        g.reload(wait_until='domcontentloaded');g.wait_for_timeout(300);ok('重開後記得音量',g.evaluate("SND.v.music")==33)
        g.click('#loadT');ok('一百格存滿也放得下，舊存檔讀得到',g.locator('.slot:not(.empty)').count()==20);ok('沒有橫向捲動',g.evaluate("document.documentElement.scrollWidth<=innerWidth && document.getElementById('dlgx').scrollWidth<=document.getElementById('dlgx').clientWidth"))
        g.get_by_text('匯出存檔').click();g.screenshot(path=str(R/f'shots/{tag}-export.png'))
        with g.expect_download() as d: g.get_by_text('下載檔案').click()
        f=str(R/f'shots/{tag}-save.json');d.value.save_as(f);pk=json.load(open(f,encoding='utf-8'));ok('匯出一百格 '+d.value.suggested_filename,len(pk['slots'])==100)
        g.evaluate("localStorage.clear();localStorage.setItem('december-lookback-op','1')");g.reload(wait_until='domcontentloaded');g.wait_for_timeout(300)
        g.click('#loadT');g.get_by_text('匯入存檔').click();g.locator('#dB input[type=file]').set_input_files(f);g.wait_for_timeout(300);g.get_by_role('button',name='匯入',exact=True).click();g.wait_for_timeout(300)
        ok('換瀏覽器後匯入一百格',g.evaluate("Object.keys(localStorage).filter(k=>/-slot/.test(k)).length")==100);ok('匯入後「繼續」出現',g.evaluate("!document.getElementById('cont').hidden"))
        g.locator('.slot').nth(2).get_by_text('讀取').click();g.wait_for_timeout(200);ok('匯入的存檔讀得到同一個選項',g.inner_text('#opts')==first)
        # 重複、壞檔、惡意內容
        ev=json.loads(json.dumps(pk));sl=ev['slots'];ev['slots']={'1':sl['1'],'2':sl['2'],'3':sl['3']};ev['slots']['2']['s']['bg']='x" onerror="window.PWN=1';ev['slots']['3']['s']['cast']=['<img src=x onerror=window.PWN=1>']
        def paste(x):
            g.click('#bSave');g.get_by_text('匯入存檔').click();g.locator('#dB textarea').fill(x);g.get_by_text('匯入貼上的文字').click();g.wait_for_timeout(150)
        g.evaluate("for(let i=2;i<=100;i++)localStorage.removeItem('december-lookback-slot'+i)")
        paste('{"a":1');ok('壞文字會說讀不懂','讀不懂' in g.inner_text('#dB'));g.click('#dX')
        paste(json.dumps(ev));x=g.inner_text('#dB');ok('壞掉的格子會跳過','有 2 格壞掉' in x and '1 格的位置已經有存檔' in x);g.screenshot(path=str(R/f'shots/{tag}-import.png'))
        g.get_by_text('都保留').click();g.wait_for_timeout(200);ok('重複的放到空格',g.evaluate("Object.keys(localStorage).filter(k=>/-slot/.test(k)).length")==2 and not g.evaluate("window.PWN"));g.click('#dX')
        g.click('#bHome');g.click('#loadT');g.locator('.slot').nth(0).get_by_text('讀取').click();g.wait_for_timeout(200);ok('舊格式讀取',g.inner_text('#opts')==first)
        # 每一種畫面的存檔都要通得過檢查
        for ph in ('map','gift','eve','end'):
            g.evaluate("""ph=>{const k='december-lookback-slot',r=JSON.parse(localStorage.getItem(k+1)),s=r.s;Object.assign(s,{phase:ph,q:[],day:ph==='map'?2:5,gift:ph==='map'||ph==='gift'?'':'tape',who:'ruri',route:'ruri',pickKey:'pick1',then:'end0',endk:0,cast:[]});s.ev.ruri=3;if(ph==='end')s.eve=JSON.stringify({...s,phase:'gift',eve:null,then:'pick'});localStorage.setItem(k+5,JSON.stringify(r))}""",ph)
            pk2=g.evaluate("JSON.stringify({game:'december-lookback',slots:{7:JSON.parse(localStorage.getItem('december-lookback-slot5'))}})")
            g.evaluate("localStorage.removeItem('december-lookback-slot7')");g.click('#bHome') if g.is_visible('#bHome') else None
            g.click('#loadT');g.get_by_text('匯入存檔').click();g.locator('#dB textarea').fill(pk2);g.get_by_text('匯入貼上的文字').click();g.wait_for_timeout(100);g.get_by_role('button',name='匯入',exact=True).click();g.wait_for_timeout(100)
            g.locator('.slot').nth(6).get_by_text('讀取').click();g.wait_for_timeout(200);ok('匯入並讀取 '+ph,g.is_visible('#end' if ph=='end' else '#map'))
        # 改版以前的存檔
        for nm,ch,want in (('選人畫面',{'phase':'map','day':2,'q':[],'then':'day','who':'mio'},'#play'),('冬至前',{'phase':'play','day':5,'then':'gift','who':'yako','q':[{'t':'say','w':'','m':'','x':'測試'}]},'#play'),('交往篇',{'phase':'play','day':5,'then':'love6','who':'reina','q':[{'t':'say','w':'','m':'','x':'測試'}]},'#play'),('平安夜',{'phase':'eve','day':5,'then':'pick','who':'','gift':'tape','q':[]},'#map')):
            z={k:3 for k in('mio','akane','tsumugi','reina','ruri','yako')};old={'bg':'street','cast':[],'mood':{},'mode':'','aff':z,'ev':{**{k:0 for k in z},'ruri':3},'looks':z,'gift':'','log':[],'eve':None,**ch}
            g.evaluate("s=>localStorage.setItem('december-lookback-auto',JSON.stringify(s))",old);g.reload(wait_until='domcontentloaded');g.click('#cont');g.wait_for_timeout(150);ok('舊存檔接得上：'+nm,g.is_visible(want))
            for _ in range(3): g.evaluate("document.getElementById('next').click()")
        g.close()
        c=b.new_context();c.close()
