"""把白底或背景沒去乾淨的表情圖，只取臉的部分接到同一個人的「平靜」立繪上。
用法：python3 tools/faces.py 角色 表情 原圖.png  → art/立繪/角色_表情.png（需要 opencv）"""
import sys, pathlib, cv2, numpy as np
ROOT = pathlib.Path(__file__).resolve().parent.parent
# 臉的橢圓：中心 x、y，半徑 x、y，傾斜角度
FACE = {'凜':(525,285,98,112,0),'澪':(519,300,98,112,0),'茜':(540,282,108,110,-3),'紬':(512,298,116,112,-8),'玲奈':(529,262,96,112,-6),'琉璃':(478,300,98,112,0),'夜子':(495,290,98,112,0)}
def read(p):
    im = cv2.imdecode(np.fromfile(p, np.uint8), cv2.IMREAD_UNCHANGED)
    if im.shape[2] == 3: im = np.dstack([im, np.full(im.shape[:2], 255, np.uint8)])
    return im if im.shape[:2] == (1536,1024) else cv2.resize(im, (1024,1536), interpolation=cv2.INTER_AREA)
def white(im):
    a = im[...,3:].astype(np.float32)/255; return im[...,:3]*a+255*(1-a)
def clean(im): # 去掉背景殘影
    im = im.copy(); a = im[...,3].astype(np.float32); im[...,3] = np.clip((a-150)*255/80, 0, 255).astype(np.uint8); return im
def paste(who, mood, src):
    base = read(ROOT/f'art/立繪/{who}_平靜.png'); new = read(src)
    cx,cy,rx,ry,ang = FACE[who]; B, N = white(base).astype(np.float32), white(clean(new)).astype(np.float32)
    g = lambda x: cv2.GaussianBlur(cv2.cvtColor(x.clip(0,255).astype(np.uint8), cv2.COLOR_BGR2GRAY), (0,0), 2)
    # 用頭髮與輪廓對齊，避開會變的五官
    m = np.zeros((1536,1024), np.uint8); cv2.ellipse(m,(cx,cy),(rx*2,ry*2),0,0,360,255,-1); cv2.ellipse(m,(cx,cy+15),(int(rx*.75),int(ry*.75)),0,0,360,0,-1)
    M = np.eye(2,3,dtype=np.float32)
    cc, M = cv2.findTransformECC(g(B), g(N), M, cv2.MOTION_AFFINE, (3,200,1e-6), m, 5)
    N = cv2.warpAffine(N, M, (1024,1536), flags=cv2.INTER_CUBIC|cv2.WARP_INVERSE_MAP, borderMode=cv2.BORDER_REPLICATE)
    # 用對齊後的頭髮與臉，求出整體色調的轉換，再套到新的臉上
    fit = np.zeros((1536,1024), np.uint8); cv2.ellipse(fit,(cx,cy-20),(int(rx*1.25),int(ry*1.35)),0,0,360,1,-1)
    fit = (fit>0)&(base[...,3]>230)&(np.abs(cv2.blur(B,(5,5))-cv2.blur(N,(5,5))).max(2)<75)
    X, Y = N[fit], B[fit]
    for _ in range(4): # 往「不變」收斂，沒取樣到的顏色（例如眼睛）才不會被帶偏
        mx, d = X.mean(0), Y-X; md = d.mean(0); Z = X-mx; V = Z.T@Z/len(Z)
        C = np.linalg.solve(V+np.eye(3)*np.trace(V)*.06, Z.T@(d-md)/len(Z)); e = np.abs(X+Z@C+md-Y).max(1); keep = e<np.percentile(e,75); X, Y = X[keep], Y[keep]
    # 頭髮和皮膚以外的顏色只少量校正
    dist = np.sqrt((((N-mx)@np.linalg.inv(V+np.eye(3)*30))*(N-mx)).sum(-1)); w = np.clip((4.5-dist)/2, .15, 1)[...,None]
    N = N+((N-mx)@C+md)*cv2.GaussianBlur(w.astype(np.float32),(0,0),1.5)[...,None]
    k = np.zeros((1536,1024), np.float32); cv2.ellipse(k,(cx,cy),(rx-10,ry-10),ang,0,360,1,-1); k = cv2.GaussianBlur(k,(0,0),7)[...,None]
    out = base.copy(); out[...,:3] = (base[...,:3]*(1-k)+N.clip(0,255)*k).round().astype(np.uint8)
    p = ROOT/f'art/立繪/{who}_{mood}.png'; cv2.imencode('.png', out)[1].tofile(p); print(who, mood, '對齊度', round(cc,3))
if __name__ == '__main__': paste(*sys.argv[1:4])
