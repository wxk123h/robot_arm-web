from pathlib import Path
import json
from PIL import Image,ImageDraw
from pypdf import PdfReader
root=Path(__file__).resolve().parents[1];reader=PdfReader(root/'docs/manual.pdf');text='\n'.join(p.extract_text() or '' for p in reader.pages)
required=['Piper Blocks','./start.sh','./install.sh','./can_setup.sh','第一次运行','积木参考','正方形','实机验收未完成']
for phrase in required:
    if phrase not in text:raise RuntimeError('Missing extracted text: '+phrase)
digits=len(str(len(reader.pages)));pages=[root/'reports/manual-pages'/('page-'+str(i).zfill(digits)+'.png') for i in range(1,len(reader.pages)+1)];thumbs=[]
for old in (root/'reports/manual-pages').glob('page-*.png'):
    if old not in pages:old.unlink()
for old in (root/'reports/manual-pages').glob('contact-*.png'):old.unlink()
for p in pages:
    image=Image.open(p).convert('RGB');image.thumbnail((286,405));tile=Image.new('RGB',(310,435),'#dce2eb');tile.paste(image,((310-image.width)//2,8));ImageDraw.Draw(tile).text((12,417),p.stem,fill='black');thumbs.append(tile)
for i in range(0,len(thumbs),9):
    batch=thumbs[i:i+9];sheet=Image.new('RGB',(930,435*((len(batch)+2)//3)),'white')
    for j,im in enumerate(batch):sheet.paste(im,((j%3)*310,(j//3)*435))
    sheet.save(root/f'reports/manual-pages/contact-{i//9+1}.png')
(root/'reports/manual-pages/extracted.txt').write_text(text)
result={'pages':len(reader.pages),'characters':len(text),'required_text_present':required,'embedded_fonts':sorted({str(obj.get_object().get('/BaseFont')) for p in reader.pages for obj in p['/Resources']['/Font'].values()})}
(root/'reports/pdf-qa.json').write_text(json.dumps(result,ensure_ascii=False,indent=2));print(json.dumps(result,ensure_ascii=False,indent=2))
