"""Render the delivered Chinese Markdown manual as a bookmarked, embedded-font PDF."""
from pathlib import Path
import re,html,sys
from reportlab.pdfgen import canvas
from reportlab.platypus import SimpleDocTemplate,Paragraph,Spacer,Table,TableStyle,Image,PageBreak,KeepTogether
from reportlab.lib.styles import getSampleStyleSheet,ParagraphStyle
from reportlab.lib.enums import TA_LEFT
from reportlab.lib.colors import HexColor,white
from reportlab.lib.pagesizes import A4
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont

root=Path(__file__).resolve().parents[1];font=root/'frontend/public/fonts/PiperCJK.ttf';pdfmetrics.registerFont(TTFont('PiperCJK',str(font)));pdfmetrics.registerFontFamily('PiperCJK',normal='PiperCJK',bold='PiperCJK',italic='PiperCJK',boldItalic='PiperCJK')
pdfmetrics.registerFont(TTFont('PiperLatin',str(root/'frontend/public/fonts/PiperLatin.ttf')));pdfmetrics.registerFontFamily('PiperLatin',normal='PiperLatin',bold='PiperLatin',italic='PiperLatin',boldItalic='PiperLatin')
styles=getSampleStyleSheet()
styles.add(ParagraphStyle('CJK',fontName='PiperCJK',fontSize=10,leading=17,textColor=HexColor('#283347'),wordWrap='CJK',spaceAfter=7))
styles.add(ParagraphStyle('TitleCN',parent=styles['CJK'],fontSize=26,leading=36,textColor=HexColor('#1b355e'),spaceAfter=18))
styles.add(ParagraphStyle('H1CN',parent=styles['CJK'],fontSize=16,leading=23,textColor=HexColor('#244a7c'),spaceBefore=16,spaceAfter=10,keepWithNext=True))
styles.add(ParagraphStyle('H2CN',parent=styles['CJK'],fontSize=12,leading=19,textColor=HexColor('#244a7c'),spaceBefore=12,spaceAfter=6,keepWithNext=True))
styles.add(ParagraphStyle('CellCN',parent=styles['CJK'],fontSize=8.4,leading=13,spaceAfter=0))
styles.add(ParagraphStyle('CodeCN',parent=styles['CJK'],fontSize=8.7,leading=15,backColor=HexColor('#f1f5fa'),borderPadding=9,spaceBefore=5,spaceAfter=12))
def mixed(s,code=False):
    runs=[];last=None;buffer=''
    for c in s:
        name='PiperLatin' if ord(c)<0x3000 else 'PiperCJK'
        if name!=last and buffer:runs.append((last,buffer));buffer=''
        last=name;buffer+=c
    if buffer:runs.append((last,buffer))
    result=[]
    for name,chunk in runs:
        value=html.escape(chunk)
        if code:value=value.replace(' ','&#160;')
        result.append(f'<font name="{name}">{value}</font>')
    return ''.join(result)
def fmt(s):
    s=re.sub(r'\[([^\]]+)\]\(([^)]+)\)',r'\1',s)
    return mixed(s.replace('**','').replace('`',''))
story=[];lines=(root/'docs/manual.md').read_text().splitlines();i=0
while i<len(lines):
    line=lines[i]
    if not line.strip():i+=1;continue
    if line.startswith('```'):
        code=[];i+=1
        while i<len(lines) and not lines[i].startswith('```'):code.append(lines[i]);i+=1
        story.append(Paragraph('<br/>'.join(mixed(x,code=True) for x in code),styles['CodeCN']));i+=1;continue
    if line.startswith('|'):
        table=[]
        while i<len(lines) and lines[i].startswith('|'):
            cells=[x.strip() for x in lines[i].strip('|').split('|')]
            if not all(re.fullmatch(r'[:\- ]+',x or '-') for x in cells):table.append([Paragraph(fmt(x),styles['CellCN']) for x in cells])
            i+=1
        count=len(table[0]);widths=[(A4[0]-92)/count]*count
        if count==3:widths=[115,165,A4[0]-92-280]
        t=Table(table,colWidths=widths,repeatRows=1,hAlign='LEFT');t.setStyle(TableStyle([('BACKGROUND',(0,0),(-1,0),HexColor('#e7eef8')),('VALIGN',(0,0),(-1,-1),'TOP'),('LINEBELOW',(0,0),(-1,0),.6,HexColor('#becbe0')),('GRID',(0,1),(-1,-1),.25,HexColor('#dbe2ed')),('ROWBACKGROUNDS',(0,1),(-1,-1),[white,HexColor('#f8fafd')]),('LEFTPADDING',(0,0),(-1,-1),7),('RIGHTPADDING',(0,0),(-1,-1),7),('TOPPADDING',(0,0),(-1,-1),7),('BOTTOMPADDING',(0,0),(-1,-1),7)]));story.extend([t,Spacer(1,10)]);continue
    if line.startswith('!['):
        m=re.search(r'!\[.*?\]\((.*?)\)',line);path=(root/'docs'/m.group(1)).resolve()
        if path.exists():
            from PIL import Image as PILImage
            w,h=PILImage.open(path).size;width=A4[0]-92;story.extend([Image(str(path),width=width,height=width*h/w),Spacer(1,12)])
        i+=1;continue
    if line.startswith('# '):story.append(Paragraph(fmt(line[2:]),styles['TitleCN']))
    elif line.startswith('## '):
        story.append(Paragraph(fmt(line[3:]),styles['H1CN']))
    elif line.startswith('### '):story.append(Paragraph(fmt(line[4:]),styles['H2CN']))
    else:story.append(Paragraph(fmt(line),styles['CJK']))
    i+=1
def page_header(c,doc):
    c.saveState();c.setFont('PiperCJK',8);c.setFillColor(HexColor('#6a7d98'));header=Paragraph(mixed('Piper Blocks  /  软件验收版 · 实机验收未完成'),styles['CellCN']);header.wrap(A4[0]-92,20);header.drawOn(c,46,A4[1]-30);c.setStrokeColor(HexColor('#dbe2ed'));c.line(46,39,A4[0]-46,39);footer=Paragraph(mixed('本地交付 · 2026-12-03'),styles['CellCN']);footer.wrap(300,20);footer.drawOn(c,46,22);c.setFont('PiperLatin',8);c.drawRightString(A4[0]-46,25,str(doc.page));c.restoreState()
class ManualDoc(SimpleDocTemplate):
    def afterFlowable(self,flowable):
        if isinstance(flowable,Paragraph) and flowable.style.name in ('H1CN','H2CN'):
            key='section-'+str(getattr(self,'section_index',0));self.section_index=getattr(self,'section_index',0)+1;self.canv.bookmarkPage(key);self.canv.addOutlineEntry(flowable.getPlainText(),key,0 if flowable.style.name=='H1CN' else 1,closed=False)
doc=ManualDoc(str(root/'docs/manual.pdf'),pagesize=A4,leftMargin=46,rightMargin=46,topMargin=48,bottomMargin=50,title='Piper Blocks 操作手册（软件验收版）',author='Piper Blocks local project')
doc.build(story,onFirstPage=page_header,onLaterPages=page_header)
print(root/'docs/manual.pdf')
