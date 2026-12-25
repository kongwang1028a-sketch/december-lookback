import os, pathlib
ROOT=pathlib.Path(__file__).resolve().parent.parent
os.makedirs(ROOT/'shots',exist_ok=True);os.chdir(ROOT/'shots')
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome');g=b.new_page(viewport={'width':1600,'height':900})
    g.on('pageerror',lambda e:print('ERR',e));g.goto(ROOT.as_uri()+'/tools/preview.html');g.screenshot(path='sheet.png',full_page=True)
