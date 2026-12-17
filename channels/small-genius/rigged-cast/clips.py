"""all motion clips -> clips.npz: per clip (frames@30, 67 nodes) local rotations + pelvis translation, one common skeleton"""
import glob, os, json, numpy as np
from glb import Glb
def samp(t,v,T,quat):
    if len(t)==1: return np.repeat(v[:1],len(T),0)
    i=np.clip(np.searchsorted(t,T,side="right")-1,0,len(t)-2); k=((T-t[i])/np.maximum(1e-9,t[i+1]-t[i])).clip(0,1)[:,None]; a,b=v[i],v[i+1].copy()
    if quat: b[(a*b).sum(1)<0]*=-1
    r=a+(b-a)*k; return r/np.linalg.norm(r,axis=1,keepdims=True) if quat else r
if __name__=="__main__":
    g=Glb("motion/_skeleton.glb"); g0=Glb("motion/walk.glb"); N=g0.j["nodes"]; names=[n["name"] for n in N]; par={c:i for i,n in enumerate(N) for c in n.get("children",[])}
    out={}; meta={}
    for f in sorted(glob.glob("motion/*.glb")):
        nm=os.path.basename(f)[:-4]
        if nm[0]=="_": continue
        g=Glb(f); nn=[n["name"] for n in g.j["nodes"]]; assert set(names)<=set(nn),(nm,set(names)-set(nn)); an=g.j["animations"][0]; dur=max(float(g.acc(s["input"]).max()) for s in an["samplers"]); T=np.arange(0,dur+1e-4,1/30)
        R=np.tile([0,0,0,1.0],(len(T),len(names),1)); P=np.zeros((len(T),len(names),3))
        for i,n in enumerate(names): d=g.j["nodes"][nn.index(n)]; R[:,i]=d.get("rotation",[0,0,0,1]); P[:,i]=d.get("translation",[0,0,0])
        for c in an["channels"]:
            s=an["samplers"][c["sampler"]]; n=nn[c["target"]["node"]]
            if n not in names: continue
            i=names.index(n); t=g.acc(s["input"]).ravel().astype(float); v=g.acc(s["output"]).astype(float)
            if c["target"]["path"]=="rotation": R[:,i]=samp(t,v,T,1)
            elif c["target"]["path"]=="translation": P[:,i]=samp(t,v,T,0)
        out[nm+"_R"]=R.astype(np.float32); out[nm+"_P"]=P.astype(np.float32); meta[nm]=len(T)
    out["names"]=np.array(names); out["parent"]=np.array([par.get(i,-1) for i in range(len(names))]); np.savez_compressed("clips.npz",**out); print(meta)
