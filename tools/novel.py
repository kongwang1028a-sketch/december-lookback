"""把遊戲劇本排成小說格式的 Word 檔。用法：python3 tools/novel.py 輸出.docx（需要 node 與 python-docx）"""
import json, subprocess, sys, pathlib
from docx import Document
from docx.shared import Pt
from docx.oxml.ns import qn
R=pathlib.Path(__file__).resolve().parent
D=json.loads(subprocess.check_output(['node',R/'dump.js'])); P=D['people']; S=D['scenes']
N={'rin':'我','mio':'澪','akane':'茜','tsumugi':'紬','reina':'玲奈','ruri':'琉璃','yako':'夜子'}
T={'smile':['{}笑了笑','{}微微一笑','{}彎起眼睛'],'happy':['{}笑了出來','{}笑著說','{}笑得很開心'],'shy':['{}別開視線','{}的臉有點紅','{}小聲說'],'sad':['{}垂下眼睛','{}的聲音低了下去','{}安靜了一下'],'angry':['{}皺起眉頭','{}沒好氣地說'],'surprised':['{}愣了一下','{}睜大眼睛'],'calm':['{}說','{}看著我說','{}慢慢地說']}
TEL={'smile':['話筒裡，{}好像笑了'],'happy':['{}在電話那頭笑了'],'shy':['{}的聲音變小了','話筒裡，{}小聲說'],'sad':['{}的聲音低了下去'],'angry':['{}對著話筒喊'],'surprised':['{}的聲音高了起來'],'calm':['{}在電話那頭說','話筒裡，{}說']}
cnt={}
def tag(w,m,tel):
    if w=='rin': pool=['我說','我開口','我回答']; m='x'
    elif w=='ruri' and m=='calm': pool=['{}平淡地說','{}像在唸報告','{}說']
    elif w=='akane' and m=='happy': pool=['{}大聲說','{}笑得很大聲','{}揮著手說']
    elif w=='reina' and m=='angry' and not tel: pool=['{}雙手抱胸','{}瞪著我','{}沒好氣地說']
    else: pool=(TEL if tel else T)[m]
    i=cnt[(w,m)]=cnt.get((w,m),-1)+1; return pool[i%len(pool)].format(N[w])
d=Document(); st=d.styles['Normal']; st.font.name='Noto Serif TC'; st.font.size=Pt(12); st.element.rPr.rFonts.set(qn('w:eastAsia'),'Noto Serif TC')
def para(x,b=False,i=False):
    p=d.add_paragraph(); r=p.add_run(x); r.bold=b; r.italic=i; return p
def prose(ops,st=None):
    st=st or {'last':None,'prev':None,'mood':{},'cast':2,'tel':False,'n':0}; k=0
    while k<len(ops):
        o=ops[k]; t=o['t']
        if t=='cast': st['cast']=len(o['v'])+1; st['last']=None
        elif t=='pair': st['cast']=2
        elif t=='phone': st['cast']=2; st['tel']=True
        elif t in('bg','clear'): st['last']=None; st['tel']=False
        elif t=='day': para(o['x'],b=True); st['last']=None
        elif t=='say' and not o['w']: para(o['x']); st['last']='nar' if st['last'] is None else st['last']; st['n']+=1
        elif t=='say':
            w=o['w']; run=[o]
            while k+1<len(ops) and ops[k+1]['t']=='say' and ops[k+1].get('w')==w: k+=1; run.append(ops[k])
            m=o['m']; new=st['mood'].get(w)!=m and m not in('calm','smile') and w!='rin'
            need=st['cast']>2 or st['last'] in(None,'nar') or w==st['last'] or new or len(run)>1 and w!='rin'
            say=lambda x:'「'+x.replace('「','『').replace('」','』')+'」'
            q=say(run[0]['x']); rest=''.join(a['x'] for a in run[1:])
            if need: q+=(N[w]+'沒有馬上說話' if set(run[0]['x'])<={'…'} and w!='rin' else tag(w,m,st['tel']))+('，' if rest else '。')
            if rest: q+=say(rest)
            para(q); st['mood'][w]=run[-1]['m']; st['last']=w
        elif t=='ch':
            for n,c in enumerate(o['o']):
                para(f"◇ 選擇{'一二三'[n]}　{c['x']}",b=True); s={**st,'mood':dict(st['mood']),'last':None}; prose(c['r'],s)
            para('◇ 選擇結束，劇情繼續',b=True); st['last']=None
        elif t=='look':
            para(o['x']); para('◆ 回頭看（按下按鈕才會看到）',b=True); prose(o['r'],{**st,'mood':dict(st['mood']),'last':None}); para('◆ 回頭看結束',b=True); st['last']=None
        k+=1
def front():
    d.add_heading('十二月，回頭看｜小說校對稿',0)
    d.add_heading('讀之前',1)
    for x in ['這份稿子的敘述和台詞，都是遊戲裡的原文。「澪笑了笑」「我說」這類說話提示，是整理成小說時加的，遊戲裡用立繪和名牌表示，不會出現。','◇ 是玩家的選擇，每次只會看到其中一條。◆ 是「回頭看」，沒按按鈕就不會看到。','五個晚上由玩家決定見誰，所以六條路線各自獨立，可以分開讀。']: d.add_paragraph(x)
    d.add_heading('時間線',1)
    for x in ['小時候：凜和澪是青梅竹馬。凜保護澪、教她功課；澪會因為吃醋故意跌倒。','國一，十一月二十九日，十二歲：西側樓梯的那件事。凜聽見聲音，不知道是什麼，也沒有回頭。澪發現是凜撞的，向老師說是自己，從此裝作和凜不熟。凜不懂原因，怨了她兩年多，也失去自信。','高中開學前一晚，四月七日：七個人收到「新生茶會」的邀請，走進山上的舊校舍，喝了可可睡著。四月八日到五月七日：被關在裡面的舊監獄。原本只要關十天，第十一天夜子要開門時看守醒來，才變成三十天。第一週，凜相信自己是對的；第二週，看到四十秒影片，在告解室和澪說開，夜子承認是她關的；第三週，在地下，六個人把正義還給凜；第四週，凜學會先問、先回頭；第三十天，澪想獨自留在鐘塔，凜喊大家一起幫忙。隔天一早，七個人走下坡道。之後每年十一月二十九日一起吃飯，今年是第八次。','高二：茜的右膝受傷。','現在，二十二歲：大學剛畢業，剛開始工作。距離國一那天十年。','平安夜告白之後：進入交往篇。澪七月、茜八月、玲奈十月、紬隔年平安夜、琉璃六月、夜子隔年十一月二十九日，各有一次吵架與和好。','五年後，二十七歲：澪、茜、紬、玲奈、琉璃的真結局。','八年後，三十歲：夜子的真結局，她第一次叫「凜」。']: d.add_paragraph(x,style='List Bullet')
    d.add_heading('已經修正的矛盾',1)
    for x in ['夜子的樓梯：她在第三次見面說，十年來沒有從西側樓梯走下去過，但序章和大掃除裡她都走了。序章改成她說「我走另一邊的樓梯，門口見」，變成伏筆；大掃除改成她站在樓梯口數箱子。','夜子的手帕：外婆給的那條弄丟了，但立繪上她手裡拿著一條。補了一句，現在這條是後來自己買的。','日期：大掃除說是週末，原本的十二月十日是星期四。改成十二月十二日（六），其餘見面日也改成平日。','澪第一次見面：訊息說中午前下班，凜卻是傍晚到，澪又說休息時間結束。統一成傍晚下班。','澪第三次見面：晚上見面卻說剛值完夜班；又說大學才第一次在凜家睡著，後面卻說國中就聽慣她的呼吸。兩處都改順了。','依賴「回頭看」的台詞：澪練習說「我想去」、紬的熱可可、茜在橋上大喊、紬的雨傘，沒按按鈕的玩家看不到，後面卻直接提起。都改成一定看得到的內容。','依賴選項的台詞：琉璃的「無名稱的架子」和走音的歌、茜請玲奈看合約、紬把書留在店裡，都和其他選項衝突，已改掉。','開放日：寫了最後一位客人已經離開，茜的結局裡校門口卻還有很多人。改成幾個沒走遠的客人。','舊校舍的去留：有的結局說明年不拆，有的說後來才決定。統一成春天先不拆。','場景時間：茜和夜子有兩場寫晚上，琉璃的看星星也是，但背景是夕陽。文字改成傍晚。','玲奈搬家：第一次見面像是剛搬出家裡，後面卻說第一年不會洗米。改成「又搬家了」，因為離研修所近。']: d.add_paragraph(x,style='List Bullet')
def build(out):
    front()
    H=lambda x,l=1:d.add_heading(x,l)
    H('序章'); prose(S['prologue']); H('共同章節　開學日的夢'); prose(S['cage']); H('共同章節　大掃除'); prose(S['group']); H('共同章節　停電的晚上'); prose(S['night']); H('共同章節　沒有約人的冬至'); prose(S['solo']); H('共同章節　開放日'); prose(S['eve'])
    for g in ['mio','akane','tsumugi','reina','ruri','yako']:
        H(P[g]['n'])
        for i in range(3):
            H('第'+'一二三'[i]+'次見面',2); para('手機訊息：'+D['invite'][g][i],i=True); prose(S[f'{g}{i+1}'])
        H('冬至約會（見滿三次才會發生）',2); prose(S[g+'4'])
        w,_,x=D['thanks'][g].partition(':'); H('平安夜　送對禮物時',2); para(f"我把包好的{D['gifts'][P[g]['gift']][0]}遞給她。"); para('「'+x.strip()+'」'+tag(g,w.split()[1],False)+'。')
        H(f"告白　{D['ends'][g][0]}",2); prose(S[g+'Good'])
        for i,l in((5,'吵架'),(6,'找人商量'),(7,'和好（戀人結局到這裡）')): H('交往篇　'+l,2); prose(S[f'{g}{i}'])
        for k,n,l in(('True',1,'真結局'),('Miss',2,'錯過')): H(f"{l}　{D['ends'][g][n]}",2); prose(S[g+k])
    H('大家的結局　七個人的教室'); prose(S['together']); d.save(out)
if __name__=='__main__': build(sys.argv[1])
