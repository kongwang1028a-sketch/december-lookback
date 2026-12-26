# 音量、一百格存檔、選項存檔
from playwright.sync_api import sync_playwright
import pathlib,os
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
        g.locator('.slot').nth(2).get_by_text('讀取').click();g.wait_for_timeout(200);ok('舊格式讀取',g.inner_text('#opts')==first);g.close()
        c=b.new_context();c.close()
