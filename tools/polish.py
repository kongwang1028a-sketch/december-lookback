"""GPT 潤稿包。export：輸出帶編號的稿子；import：把潤好的稿子放回 story.js。
用法：python3 tools/polish.py export 資料夾   |   python3 tools/polish.py import 檔案1.txt 檔案2.txt …"""
import re, sys, pathlib
F=pathlib.Path(__file__).resolve().parent.parent/'story.js'
SETS=[('1_共同章節',['prologue','cage','group','night','solo','eve','together'])]+[(f'{i+2}_{n}',k) for i,(n,k) in enumerate([('澪','mio'),('茜','akane'),('紬','tsumugi'),('玲奈','reina'),('琉璃','ruri'),('夜子','yako')])]
NAME={'':'旁白','rin':'凜','mio':'澪','akane':'茜','tsumugi':'紬','reina':'玲奈','ruri':'琉璃','yako':'夜子','?':'選項','<':'旁白'}
GUIDE='''請幫我潤稿。這是繁體中文百合戀愛遊戲的劇本，主角御堂凜第一人稱，大家都是 22 歲、大學剛畢業的成年人。背景：國一時夜子被撞下樓梯；高中開學日，夜子把七個人關在舊監獄一個月，逼大家說出真相；現在是國一之後第十年。
規則：
1. 每行格式是「編號｜說話者｜內容」。請保留全部編號、說話者和行數，不合併、不拆行、不增刪，只改內容。
2. 用台灣習慣的繁體中文。讓語句更順、更有畫面，但保持簡潔，每行不超過原本的 1.3 倍長。不需要改的就照抄。
3. 不改劇情、時間、數字、人名和稱呼。
4. 保留口吻：凜簡短認真，凜以「我」敘述。澪輕聲溫柔。茜大聲、驚嘆號多。紬有禮貌、會結巴。玲奈先罵人再關心，常說「才不是」「囉嗦」。琉璃像寫報告，「確認」「登記完成」「以上」。夜子像猜謎，句尾有「喔」「呢」，只叫凜「御堂同學」；紬叫凜「凜同學」；三十歲真結局的「凜」要保留。
5. 重複出現的句子是刻意呼應，請保留：「等一下」「不夠」「還沒有原諒」「零到十，痛幾分」「這一段，可以寫嗎」「不剪」。
6. 輸出成一個 UTF-8 的 .txt 檔讓我下載，檔名和原檔相同，內容只有編號行，不要加說明。

'''
def rows():
    L=F.read_text(encoding='utf-8').split('\n'); sc=None; n=0
    for i,l in enumerate(L):
        m=re.match(r'^(\w+):`$',l)
        if m: sc=m[1]; n=0; continue
        if sc is None or l.startswith('`'): continue
        m=re.match(r'^(\s*)(?:(: )|(\? )|(< )|(\w+ \w+: |\w+: ))(.*?)(\s*\| \d.*)?$',l)
        if not m or l.strip()[:1] in '@#': continue
        n+=1; w='' if m[2] else '?' if m[3] else '<' if m[4] else m[5].split(':')[0].split()[0]
        yield f'{sc}-{n:02d}',NAME[w],m[6],i,m
if __name__=='__main__':
    R=list(rows())
    if sys.argv[1]=='export':
        o=pathlib.Path(sys.argv[2]); o.mkdir(parents=True,exist_ok=True)
        for t,k in SETS:
            x=[r for r in R if (r[0].split('-')[0] in k if isinstance(k,list) else r[0].startswith(k))]
            (o/f'潤稿{t}.txt').write_text(GUIDE+'\n'.join('｜'.join(r[:3]) for r in x)+'\n',encoding='utf-8'); print(t,len(x),'行')
    else:
        new={}
        for f in sys.argv[2:]:
            for l in pathlib.Path(f).read_text(encoding='utf-8').splitlines():
                p=[a.strip() for a in l.split('｜',2)]
                if len(p)==3 and re.match(r'^\w+-\d+$',p[0]): new[p[0]]=p
        L=F.read_text(encoding='utf-8').split('\n'); c=0; known=set()
        for id,w,x,i,m in R:
            known.add(id)
            if id not in new: continue
            _,nw,nx=new[id]
            if nw!=w or not nx or '`' in nx or '|' in nx or '${' in nx: print('略過',id,nw,nx); continue
            if nx!=x: L[i]=L[i][:m.start(6)]+nx+L[i][m.end(6):]; c+=1
        F.write_text('\n'.join(L),encoding='utf-8'); print('更新',c,'行；缺少',sum(1 for r in R if r[0] not in new),'行；多出',sorted(set(new)-known)[:10])
