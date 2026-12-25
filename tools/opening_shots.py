"""播放開場動畫並在每個鏡頭截圖到 shots/"""
import os, pathlib
from playwright.sync_api import sync_playwright
ROOT=pathlib.Path(__file__).resolve().parent.parent
os.makedirs(ROOT/'shots',exist_ok=True);os.chdir(ROOT/'shots')
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome')
    for name,w,h in(('d',1200,760),('m',390,800)):
        g=b.new_page(viewport={'width':w,'height':h});g.on('pageerror',lambda e:print('ERR',e));g.goto(ROOT.as_uri()+'/index.html',wait_until='domcontentloaded')
        n=g.evaluate("opShots().length");print('總長',g.evaluate("opShots().reduce((a,s)=>a+s[0],0)"),'秒')
        g.click('#start');g.wait_for_timeout(500);print('開場顯示',g.is_visible('#op'));g.click('#opX');print('跳過後進入劇情',g.is_visible('#play'));g.click('#bHome')
        g.evaluate("document.getElementById('op').hidden=false")
        for i in range(n):
            g.evaluate(f"document.getElementById('opV').innerHTML=opShots()[{i}][1]");g.wait_for_timeout(2400 if i>9 else 1100);g.screenshot(path=f'op-{name}{i:02d}.png')
