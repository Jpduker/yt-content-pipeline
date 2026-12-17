"""what UniRig learned about our body -> unirig/weights.npz: how torso, arms and legs follow the bones"""
import sys,os,numpy as np; H=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0,H); from glb import Glb; import skel
g=Glb(H+"/unirig/rigged.glb"); sk=g.j["skins"][0]; J=sk["joints"]; ib=g.acc(sk["inverseBindMatrices"]).reshape(-1,4,4).transpose(0,2,1); pos=np.array([np.linalg.inv(m.astype(float))[:3,3] for m in ib]); pr=g.j["meshes"][0]["primitives"][0]["attributes"]; V=g.acc(pr["POSITION"]); wi=g.acc(pr["JOINTS_0"]).astype(int); ww=g.acc(pr["WEIGHTS_0"]).astype(float); ww/=ww.sum(1,keepdims=True)
nm=["pelvis","spine_01","spine_02","spine_03","neck_01","head"]+["clavicle_l","upperarm_l","lowerarm_l"]+["hand_l"]*16+["clavicle_r","upperarm_r","lowerarm_r"]+["hand_r"]*16+["thigh_l","calf_l","foot_l","ball_l","thigh_r","calf_r","foot_r","ball_r"]; assert len(nm)==len(J)
U=sorted(set(nm)); W=np.zeros((len(V),len(U)))
for c in range(4): np.add.at(W,(np.arange(len(V)),[U.index(nm[k]) for k in wi[:,c]]),ww[:,c])
from body import Person
p=Person("m"); p.torso(uv="#ccc"); nT=p.n; p.arm("#ccc",to=1.0); nA=p.n; p.leg("#ccc"); Q=np.concatenate(p.V); i=np.array([((V-q)**2).sum(1).argmin() for q in Q]); d=np.linalg.norm(V[i]-Q,axis=1); print("match error max %.4f m"%d.max()); G=W[i]
def mine(a,b):
    x=np.zeros((b-a,len(U))); wi_=np.concatenate([w[0] for w in p.W])[a:b]; w_=np.concatenate([w[1] for w in p.W])[a:b]; [np.add.at(x,(np.arange(b-a),[U.index(skel.NM[k]) if skel.NM[k] in U else 0 for k in wi_[:,c]]),w_[:,c]) for c in range(4)]; return x
for n,a,b in (("torso",0,nT),("arms",nT,nA),("legs",nA,len(Q))): print(n,"mean difference to the hand-made weights %.3f"%(np.abs(G[a:b]-mine(a,b)).sum(1).mean()/2))
np.savez(H+"/unirig/weights.npz",names=U,torso=G[:26*37].reshape(26,37,-1),arm_l=G[nT:nT+21*19].reshape(21,19,-1).mean(1),arm_r=G[nT+21*19+1:nT+2*21*19+1].reshape(21,19,-1).mean(1),leg_l=G[nA:nA+19*21].reshape(19,21,-1).mean(1),leg_r=G[nA+19*21+2:nA+2*19*21+2].reshape(19,21,-1).mean(1))
z=np.load(H+"/unirig/weights.npz"); 
for k in ("arm_l","leg_l"): print(k); [print(j,{U[c]:round(float(v),2) for c,v in enumerate(r) if v>.04}) for j,r in enumerate(z[k])]
print("torso side/front"); [print(j,{U[c]:round(float(v),2) for c,v in enumerate(z["torso"][j,9]) if v>.06},{U[c]:round(float(v),2) for c,v in enumerate(z["torso"][j,18]) if v>.06}) for j in range(0,26,2)]
