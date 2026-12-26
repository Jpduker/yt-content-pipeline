import numpy as np
from PIL import Image
out=[]
for n,i in (("laugh",14),("cry",16)):
    k,w=[np.asarray(Image.open(f'/tmp/p/art/Art-{j}.png').convert('RGB')).astype(np.int32) for j in (i,i+1)]
    a=255-np.clip((w-k).max(axis=2),0,255); al=np.maximum(a,1)[...,None]; c=np.clip(k*255//al,0,255); out.append(np.dstack([c,a]).astype(np.uint8))
m=np.maximum(out[0][...,3],out[1][...,3]); y,x=np.where(m>8); b=(x.min(),y.min(),x.max()+1,y.max()+1)
for n,o in zip(("laugh","cry"),out): Image.fromarray(o,'RGBA').crop(b).save(f'/tmp/p/id/{n}.png')
print(b)
# solid outline
from PIL import ImageFilter
