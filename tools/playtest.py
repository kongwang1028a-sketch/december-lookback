from playwright.sync_api import sync_playwright
import sys, os, pathlib
ROOT=pathlib.Path(__file__).resolve().parent.parent
os.makedirs(ROOT/'shots',exist_ok=True);os.chdir(ROOT/'shots')
U=''+ROOT.as_uri()+'/index.html'
def adv(g): g.evaluate("document.getElementById('next').click()")
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome')
    for name,w,h in(('d',1200,760),('m',390,800)):
        g=b.new_page(viewport={'width':w,'height':h});g.on('pageerror',lambda e:print('ERR',e))
        g.goto(U,wait_until='domcontentloaded');g.wait_for_timeout(600);g.screenshot(path=name+'0.png');g.evaluate("localStorage.setItem('december-lookback-op','1')")
        seen=set()
        def walk(girls,best,lookb,gift,eve,shots={}):
            g.click('#start') if g.is_visible('#start') else g.click('#eAgain')
            gi=0
            for i in range(3000):
                st=g.evaluate("""()=>{const v=i=>!document.getElementById(i).hidden;return{end:v('end'),map:v('map'),ch:document.querySelectorAll('#opts button').length,look:document.getElementById('look').className==='on',txt:document.getElementById('txt').textContent.length,ph:document.getElementById('cast').className,n:document.getElementById('cast').children.length,h:document.getElementById('mapH').textContent,d:v('day')}}""")
                if st['end']: return g.inner_text('#end')
                def snap(k):
                    if k not in seen: seen.add(k); g.wait_for_timeout(700); g.screenshot(path=f'{name}-{k}.png')
                if st['map']:
                    if '商店街' in st['h']: snap('gift'); g.click(f'[data-gift={gift}]')
                    elif '走向' in st['h']: snap('eve'); g.click(f'[data-g={eve}]')
                    else: snap('map'); g.click(f'[data-g={girls[gi]}]'); gi+=1
                elif st['ch']:
                    snap('ch'); acts=g.evaluate("[...document.querySelectorAll('#opts button')].length"); g.evaluate(f"document.querySelectorAll('#opts button')[Math.min({best},{acts}-1)].click()")
                elif st['look'] and lookb: snap('look'); g.evaluate("document.getElementById('look').click()")
                else:
                    if st['ph'].strip() or st['n']==1: snap((st['ph'].strip() or 'one').replace(' ','_'))
                    adv(g)
        G=dict(mio='gloves',akane='scale',tsumugi='pencil',reina='calc',ruri='tape',yako='hanky')
        for k,gf in (G.items() if name=='d' else [('reina','calc')]):
            o='yako' if k!='yako' else 'mio'
            for best,lk in((0,True),(1,True),(1,False)) : print(k,best,lk,walk([k,k,k,o,o],best,lk,gf,k).replace('\n',' | ')[:110])
        print(walk(['mio','mio','ruri','ruri','yako'],0,False,'tape','ruri').replace('\n',' | ')[:90]);print(walk(['mio']*3+['yako']*2,0,False,'tape','all').replace('\n',' | ')[:90])
        g.screenshot(path=name+'-end.png');g.click('#eGal');g.screenshot(path=name+'-gal.png');g.click('#dX');g.click('#eEve');g.wait_for_timeout(200)
        g.reload(wait_until='domcontentloaded');g.wait_for_timeout(300);g.click('#cont');print('resume',g.inner_text('#mapH'), g.evaluate("document.documentElement.scrollWidth"))
