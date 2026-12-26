"""閱讀版小說：不列分支，每條路線走最好的選擇，「回頭看」直接寫進正文。
用法：python3 tools/novel_read.py 輸出.docx（需要 node 與 python-docx）"""
import json, subprocess, sys, pathlib
from docx import Document
from docx.shared import Pt
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml.ns import qn
R=pathlib.Path(__file__).resolve().parent
D=json.loads(subprocess.check_output(['node',R/'dump.js'])); P=D['people']; S=D['scenes']
N={'rin':'我','mio':'澪','akane':'茜','tsumugi':'紬','reina':'玲奈','ruri':'琉璃','yako':'夜子'}
# 選項在小說裡的寫法；沒列出的，直接當成凜說的話
ACT={'cage#0':'我大喊：「大家！幫我！」','akane3#0':'','akane4#0':'我坐到客人的椅子上，說：「我痛。三分。」','tsumugi4#0':'我走到她身邊，踩上灰色的那一排。','ruri4#1':'我握住她那隻拿著錄音機的手。','yako1#0':'我沒有說話，只把椅子往旁邊挪了一點。','tsumugiB#0':'我替她夾上書籤，關了燈。','reinaB#0':'我撿起一塊石頭，開始挖。','yakoB#0':'我把麵推過去。','yako4#0':'我把毛毯蓋到她腿上，再繼續剪番茄。'}
FIX={'night#0':2,'ruriB#0':1} # 好感相同時，小說用哪一個選項
ASK=['我先去找了{}。','然後，我去找{}。','最後是{}。']
TITLE={'mio':['布丁變大了','先不要想我','三匙糖','很吵的鬧鐘','有關係','御堂同學','請按鈴','六階樓梯','南方的十二月'],
'akane':['很鹹的飯糰','兩坪半','九分','今天的我','沒有風','錯過的煙火','三天','線香花火','零到十'],
'tsumugi':['會變成午餐的','她沒有停下來','塗黑的三行','中間也可以站','截稿日','兩碗烏龍麵','窗上的方格','我好生氣','給蝴蝶結是紅色的人'],
'reina':['十入的蛋','一小時五十二分','七張照片','三張鈔票','陳述書','第一排','去吵架','先道歉，再抬頭','期限欄'],
'ruri':['不剪','第十四分零八秒','十四顆星星','會想再聽一次的','十一秒','四小時五十九分','沒有「以上」','兩個都放','還沒有完'],
'yako':['番茄之家','淡紫色的手帕','二十二階','不用急喔','猜謎時間','跟那天一樣','鬼說','第九階','凜']}
DAILY={'mio':['吃一整天的派對','七年份'],'akane':['這裡就是山頂','二十一次'],'tsumugi':['一個人，一本','第兩百一十一頁'],'reina':['二十六號的蛋糕','妳在幹嘛'],'ruri':['零點五秒','七小時零三分'],'yako':['沒有禮貌的聖誕老人','多煮的兩碗']}
MSG=['手機亮了一下，是{}傳來的訊息：「{}」','{}的訊息在傍晚送到：「{}」','下班前，我收到{}的訊息：「{}」']
T={'smile':['{}笑了笑','{}微微一笑','{}彎起眼睛','{}說，嘴角帶著笑','{}輕輕地笑了'],'happy':['{}笑了出來','{}笑著說','{}笑得很開心','{}笑彎了眼睛'],
'shy':['{}別開視線','{}的臉有點紅','{}小聲說','{}低下頭','{}的耳朵紅了'],'sad':['{}垂下眼睛','{}的聲音低了下去','{}輕聲說','{}看著地面'],
'angry':['{}皺起眉頭','{}沒好氣地說','{}瞪著我'],'surprised':['{}愣了一下','{}睜大眼睛','{}抬起頭'],'calm':['{}說','{}看著我說','{}慢慢地說','{}的聲音很平靜']}
Q={'calm':['{}問','{}看著我問','{}輕聲問'],'smile':['{}笑著問','{}問','{}偏著頭問']}
OWN={('ruri','calm'):['{}平淡地說','{}像在唸報告','{}說'],('akane','happy'):['{}大聲說','{}笑得很大聲','{}用力揮手','{}的聲音很有精神'],('reina','angry'):['{}雙手抱胸','{}瞪著我','{}沒好氣地說','{}的下巴抬得很高']}
TEL={'smile':['話筒裡，{}好像笑了','{}在電話那頭笑了笑'],'happy':['{}在電話那頭笑了'],'shy':['{}的聲音變小了','話筒裡，{}小聲說'],'sad':['{}的聲音低了下去','話筒裡，{}輕聲說'],'angry':['{}對著話筒喊','{}的聲音很大'],'surprised':['{}的聲音高了起來'],'calm':['{}在電話那頭說','話筒裡，{}說','{}說']}
HUSH=['{}沒有馬上說話','{}停頓了一下','{}沉默了一會兒']; ME=['我說','我說','我開口']
GIFT={'mio':'她戴上手套，指尖在裡面動了動。','akane':'她把盒子抱得很緊，像抱著一座獎盃。','tsumugi':'她把盒子捧在胸前，又數了一次。十二枝。','reina':'她按了三下，又按了一下，才小心地收進口袋。','ruri':'她把錄音帶舉到燈下，看了很久。','yako':'她把手帕摺好，又打開，再摺好。'}
cnt={}
def pick(key,pool,w):
    if key[0]=='g': pool=[x for x in pool if '我' not in x]
    i=cnt[key]=cnt.get(key,-1)+1; return pool[i%len(pool)].format(N[w])
def tag(w,m,x,tel,many=False):
    ask=x.rstrip('」』').endswith('？')
    if w=='rin': return '我問' if ask else pick('me',ME,w)
    if set(x)<={'…'}: return pick(('h',w),HUSH,w)
    if tel: return pick(('t',w,m),TEL[m],w)
    if ask and m in Q: return pick(('g' if many else 'q',w,m,1),Q[m],w)
    return pick(('g' if many else 's',w,m),OWN.get((w,m),T[m]),w)
d=Document(); st=d.styles['Normal']; st.font.name='Noto Serif TC'; st.font.size=Pt(12); st.element.rPr.rFonts.set(qn('w:eastAsia'),'Noto Serif TC')
def para(x,b=False,c=False):
    p=d.add_paragraph(); p.add_run(x.replace('…………','……')).bold=b
    if c: p.alignment=WD_ALIGN_PARAGRAPH.CENTER
def flat(key,ops):
    out=[];n=0
    for o in ops:
        if o['t']=='ch':
            if o['o'][0]['x'].startswith('去找'):
                for i,c in enumerate(o['o']): out+=[{'t':'say','w':'','x':ASK[i].format(c['x'][2:])}]+c['r']+[{'t':'gap'}] 
            else:
                a=[c['a'] or max(c.get('e',{}).values(),default=0) for c in o['o']]; c=o['o'][a.index(max(a))]; k=f'{key}#{n}'; c=o['o'][FIX[k]] if k in FIX else c; x=c['x']
                if k in ACT:
                    if ACT[k]: out.append({'t':'say','w':'','x':ACT[k]})
                else: out.append({'t':'say','w':'rin','m':'calm','x':x[1:-1] if x[0]=='「' and x[-1]=='」' else x})
                out+=c['r']+[{'t':'beat'}]
            n+=1
        elif o['t']=='look': out+=[{'t':'say','w':'','x':o['x']}]+o['r']+[{'t':'beat'}]
        else: out.append(o)
    return out
def prose(key,ops=None):
    ops=flat(key,ops or S[key]); last=None; prev=None; cast=2; tel=False; since={}; mood={}; body=False; brk=False; k=0
    def gap():
        nonlocal brk
        if brk and body: para('＊',c=True)
        brk=False
    while k<len(ops):
        o=ops[k]; t=o['t']
        if t=='cast': cast=len(o['v'])+1; tel=False
        elif t=='pair': cast=2
        elif t=='phone': cast=2; tel=True
        elif t=='bg': brk=True; last=prev=None; tel=False
        elif t=='gap': last=prev=None; tel=False; cast=2
        elif t=='day':
            brk=True; gap(); para(o['x'],b=True); body=False; last=prev=None
        elif t=='say' and not o['w']:
            gap(); para(o['x']); body=True; prev=o['x']
        elif t=='say':
            gap(); w=o['w']; run=[o]
            while len(run)<3 and k+1<len(ops) and ops[k+1]['t']=='say' and ops[k+1].get('w')==w: k+=1; run.append(ops[k])
            m=o['m']; since={a:b+1 for a,b in since.items()}; far=since.get(w,9)
            changed=mood.get(w)!=m and m not in('calm','smile') and w!='rin' and far>=5
            told=prev and cast==2 and w!='rin' and (prev.startswith(('她',N[w])) or N[w] in prev[-14:]) # 前一句敘述已經點明是誰
            xs=[a['x'] for a in run]; dots=len(xs)>1 and set(xs[0])<={'…'} and w!='rin'
            need=dots or cast>2 or w==last or (w!='rin' and last not in(None,'rin') and not told) or changed or (prev is not None and not told) or (last is None and prev is None)
            say=lambda x:'「'+x.replace('「','『').replace('」','』')+'」'
            if need:
                head,rest=xs[0],''.join(xs[1:]); q=say(head)+tag(w,m,head,tel,cast>2)+('，'+say(rest) if rest else '。'); since[w]=0
            else: q=say(''.join(xs))
            para(q); body=True; mood[w]=run[-1]['m']; last=w; prev=None
        k+=1
H=lambda x,l=1:d.add_heading(x,l)
def chapters(a,b): # 手寫的共同篇章節（novel/共同篇.md）
    for c in (R.parent/'novel/共同篇.md').read_text(encoding='utf-8').split('\n## ')[1:][a:b]:
        t,*ls=c.split('\n'); H(t,2)
        for l in ls:
            if l.strip(): para(l.strip('* '),b=l.startswith('**'))
def build(out):
    H('十二月，回頭看',0)
    para('前面是七個人共同的故事。後面六篇，是六種不同的十二月，可以照喜歡的順序讀。')
    H('七個人的十二月')
    for t,k in(('序章　十年後','prologue'),('開學日的夢','cage'),(0,4),('大掃除','group'),(4,6),('停電的晚上','night'),('開放日','eve')):
        if isinstance(t,str): H(t,2); prose(k)
        else: chapters(t,k)
    for g in ['mio','akane','tsumugi','reina','ruri','yako']:
        H(P[g]['n']+'篇'); tt=TITLE[g]
        for i in range(4):
            H(f"{'一二三四'[i]}　{tt[i]}",2)
            if i<3: para(MSG[(i+len(g))%3].format(N[g],D['invite'][g][i]))
            prose(f'{g}{i+1}')
        good=[dict(o) for o in S[g+'Good']]; w,_,x=D['thanks'][g].partition(':'); j=next(i for i,o in enumerate(good) if o['t']=='say')+1
        good[j:j]=[{'t':'say','w':'','x':f"我把包好的{D['gifts'][P[g]['gift']][0]}遞給她。"},{'t':'say','w':g,'m':w.split()[1],'x':x.strip()},{'t':'say','w':'','x':GIFT[g]}]
        H('五　'+tt[4],2); prose(g+'Good',good)
        for i in(0,1): H(f"{'六七'[i]}　{DAILY[g][i]}",2); prose(g+'AB'[i])
        for i in(5,6,7): H(f"{'八九十'[i-5]}　{tt[i]}",2); prose(f'{g}{i}')
        H('十一　'+tt[8],2); prose(g+'True')
    H('另一個平安夜'); H('七個人的教室',2); prose('together'); d.save(out)
if __name__=='__main__': build(sys.argv[1])
