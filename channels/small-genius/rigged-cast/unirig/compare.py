import sys,os,numpy as np; H=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0,H); from glb import Glb; import skel
g=Glb(H+"/unirig/rigged.glb"); sk=g.j["skins"][0]; J=sk["joints"]; ib=g.acc(sk["inverseBindMatrices"]).reshape(-1,4,4).transpose(0,2,1); pos=np.array([np.linalg.inv(m.astype(float))[:3,3] for m in ib]); pr=g.j["meshes"][0]["primitives"][0]["attributes"]; V=g.acc(pr["POSITION"]); wi=g.acc(pr["JOINTS_0"]); ww=g.acc(pr["WEIGHTS_0"]).astype(float)
print("joints",len(J),"points",len(V),"box",V.min(0).round(2),V.max(0).round(2)); d=np.load(H+"/cast/_mannequin.npz"); M=d["V"]; print("ours box",M.min(0).round(2),M.max(0).round(2))
par={c:i for i,n in enumerate(g.j["nodes"]) for c in n.get("children",[])}
s=M.max(0)-M.min(0); u=V.max(0)-V.min(0); k=(s/u); off=M.min(0)-V.min(0)*k; pos2=pos*k+off; S=skel.Skel.load("_mannequin")
for i,j in enumerate(J): a=np.linalg.norm(S.p0-pos2[i],axis=1); q=a.argmin(); print("%-10s parent %-10s at %s  nearest ours %-12s %.3f m"%(g.j["nodes"][j].get("name"),g.j["nodes"][par[j]].get("name") if j in par else "-",pos2[i].round(3),skel.NM[q],a[q]))
