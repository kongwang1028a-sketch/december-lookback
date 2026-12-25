"""把 art/立繪/角色_表情.png 轉成遊戲用的 sprites/*.webp，並更新 sprites.js。
用法：python3 tools/sprites.py（需要 Pillow）"""
import json, pathlib
from PIL import Image
ROOT = pathlib.Path(__file__).resolve().parent.parent
# 角色：(代號, 臉的中心 x)；以臉為中心裁成 840×1536，讓每個人站位一致
WHO = {'凜':('rin',525),'澪':('mio',519),'茜':('akane',536),'紬':('tsumugi',505),'玲奈':('reina',529),'琉璃':('ruri',478),'夜子':('yako',495)}
MOOD = {'平靜':'calm','微笑':'smile','開心':'happy','害羞':'shy','難過':'sad','生氣':'angry','驚訝':'surprised'}
out = ROOT/'sprites'; out.mkdir(exist_ok=True)
have = {v[0]:[] for v in WHO.values()}
for f in sorted((ROOT/'art/立繪').glob('*.png')):
    n, _, m = f.stem.partition('_')
    if n not in WHO or m not in MOOD: print('略過，檔名不符：', f.name); continue
    im = Image.open(f).convert('RGBA')
    if im.size != (1024,1536): print('尺寸不同，已縮放：', f.name, im.size); im = im.resize((1024,1536), Image.LANCZOS)
    im.putalpha(im.getchannel('A').point(lambda v: max(0, min(255, round((v-10)*255/235)))))
    k, cx = WHO[n]
    im.crop((cx-420,0,cx+420,1536)).save(out/f'{k}-{MOOD[m]}.webp', quality=88, method=6)
    have[k].append(MOOD[m])
(ROOT/'sprites.js').write_text('/* 由 tools/sprites.py 產生：每個角色已經有哪些表情 */\nconst SPRITES = '+json.dumps(have)+';\n', encoding='utf-8')
print(have)
