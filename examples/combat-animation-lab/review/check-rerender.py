"""Compare eight independent Blender renders to exact decoded atlas RGBA bytes."""
import json
from pathlib import Path
from PIL import Image
review=Path(__file__).resolve().parent
ref=review.parent/'web/assets/character'
m=json.loads((ref/'manifest.json').read_text())
atlas=Image.open(ref/m['atlas']).convert('RGBA')
rows=[]
for p in sorted((review/'.blender').glob('frame-*.png')):
    i=int(p.stem.split('-')[-1]); x=i%m['columns']*m['frameWidth']; y=i//m['columns']*m['frameHeight']
    crop=atlas.crop((x,y,x+m['frameWidth'],y+m['frameHeight']))
    rerender=Image.open(p).convert('RGBA')
    assert rerender.size==crop.size
    rows.append({'frame0':i,'pixelEqual':rerender.tobytes()==crop.tobytes()})
assert len(rows)==8 and all(row['pixelEqual'] for row in rows), rows
(review/'blender-rerender.json').write_text(json.dumps(rows,indent=2)+'\n')
