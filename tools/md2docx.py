"""把 novel/*.md 轉成 Word。用法：python3 tools/md2docx.py novel/澪篇.md 輸出.docx"""
import sys
from docx import Document
from docx.shared import Pt
from docx.oxml.ns import qn
d=Document(); s=d.styles['Normal']; s.font.name='Noto Serif TC'; s.font.size=Pt(12); s.element.rPr.rFonts.set(qn('w:eastAsia'),'Noto Serif TC')
for l in open(sys.argv[1],encoding='utf-8').read().split('\n'):
    if l.startswith('#'): n=len(l)-len(l.lstrip('#')); d.add_heading(l[n:].strip(),n)
    elif l.strip(): d.add_paragraph(l.strip())
d.save(sys.argv[2])
