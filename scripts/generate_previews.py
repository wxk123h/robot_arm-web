"""Render FK trajectory previews as small offline technical GIFs, without physics claims."""
from pathlib import Path
import json,sys
import numpy as np
from PIL import Image,ImageDraw,ImageFont
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from backend.kinematics import Kinematics
from backend.config import ROOT
k=Kinematics();font=ImageFont.truetype('/usr/share/fonts/truetype/droid/DroidSansFallbackFull.ttf',12)
def project(p):
    x,y,z=p;return (int(160+(x-y)*190),int(178+(x+y)*65-z*235))
for path in sorted((ROOT/'reports').glob('*-preview.json')):
    data=json.loads(path.read_text());trace=data['trace'];frames=[]
    indices=np.linspace(0,len(trace)-1,24).astype(int)
    for index in indices:
        sample=trace[index];image=Image.new('RGB',(320,210),'#f0f4fb');d=ImageDraw.Draw(image)
        for n in np.linspace(-.5,.7,13):
            d.line([project((n,-.5,0)),project((n,.7,0))],fill='#dee6f2')
            d.line([project((-.5,n,0)),project((.7,n,0))],fill='#dee6f2')
        tcp,origins,axes,links=k.chain(sample['q']);points=[np.zeros(3)]+[t[:3,3] for t in links]+[tcp[:3,3]]
        coords=[project(p) for p in points]
        for a,b in zip(coords,coords[1:]):d.line([a,b],fill='#6886b7',width=9)
        for x,y in coords[:-1]:d.ellipse((x-5,y-5,x+5,y+5),fill='#d2ddec',outline='#5475a8',width=2)
        x,y=coords[-1];d.ellipse((x-4,y-4,x+4,y+4),fill='#2f6bff')
        d.text((12,10),'运动学路径预览',fill='#6980a4',font=font)
        d.text((12,188),f"{sample['t']:.1f} / {data['duration']:.1f} s",fill='#6980a4',font=font)
        d.rounded_rectangle((180,194,306,198),radius=2,fill='#d4deee');d.rounded_rectangle((180,194,180+126*index/max(1,len(trace)-1),198),radius=2,fill='#6a92d6')
        frames.append(image)
    slug=path.stem.removesuffix('-preview');frames[0].save(ROOT/'examples'/f'{slug}.gif',save_all=True,append_images=frames[1:],duration=120,loop=0,optimize=True)
    print(slug,len(frames))
