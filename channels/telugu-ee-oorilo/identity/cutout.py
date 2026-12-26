import numpy as np
from PIL import Image
N=["suri","sob","ammamma","duo","left","right"]
for i,n in enumerate(N):
    k=np.asarray(Image.open(f'/tmp/p/art/Art-{2*i:02d}.png').convert('RGB')).astype(np.int32); w=np.asarray(Image.open(f'/tmp/p/art/Art-{2*i+1:02d}.png').convert('RGB')).astype(np.int32)
    a=255-np.clip((w-k).max(axis=2),0,255); al=np.maximum(a,1)[...,None]; c=np.clip(k*255//al,0,255)
    im=Image.fromarray(np.dstack([c,a]).astype(np.uint8),'RGBA'); im=im.crop(im.getchannel('A').point(lambda v:255*(v>8)).getbbox()); im.save(f'/tmp/p/id/{n}.png'); print(n,im.size)
