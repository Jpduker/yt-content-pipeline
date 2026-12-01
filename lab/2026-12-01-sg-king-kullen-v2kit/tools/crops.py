import sys, glob, numpy as np, cv2
from skimage import color, morphology, measure
from scipy.ndimage import binary_fill_holes
def faces(p):
  im = cv2.imread(p); im = cv2.resize(im, (540, int(540*im.shape[0]/im.shape[1]))); rgb=cv2.cvtColor(im,cv2.COLOR_BGR2RGB)
  L = color.rgb2lab(rgb/255.)[...,0]; S = cv2.cvtColor(rgb, cv2.COLOR_RGB2HSV)[...,1]/255.; H,W=L.shape
  keep=np.ones((H,W),bool); keep[int(H*.62):int(H*.76)]=False
  lab = measure.label(binary_fill_holes(morphology.opening((L>78)&(S<.18)&keep, morphology.disk(2))))
  out=[]
  for r in measure.regionprops(lab):
    if r.area < 0.01*H*W or r.area > 0.12*H*W or r.solidity<.86 or r.eccentricity>.8: continue
    y0,x0,y1,x1=r.bbox; c=1.45; cy,cx=(y0+y1)/2,(x0+x1)/2; s=max(y1-y0,x1-x0)*c/2
    a,b,cc,d=int(max(0,cy-s)),int(min(H,cy+s)),int(max(0,cx-s)),int(min(W,cx+s)); out.append((r.area,cv2.resize(im[a:b,cc:d],(200,200))))
  return out
rows=[]
for lab_, pat in zip(sys.argv[2::2], sys.argv[3::2]):
  fs=sorted(glob.glob(pat)); got=[]
  for f in fs: got+=faces(f)
  got=sorted(got,key=lambda t:-t[0])[:6]; tiles=[t[1] for t in got]+[np.zeros((200,200,3),np.uint8)]*(6-len(got))
  row=np.hstack(tiles); cv2.putText(row,lab_,(6,24),cv2.FONT_HERSHEY_SIMPLEX,0.8,(0,0,255),2); rows.append(row)
cv2.imwrite(sys.argv[1],np.vstack(rows))
