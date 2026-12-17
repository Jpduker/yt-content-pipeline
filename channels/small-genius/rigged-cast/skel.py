"""the human skeleton every motion clip uses, with cartoon proportions. Same joint angles as the clips, other bone lengths. Y up, +Z front, +X = the person's left"""
import os, numpy as np
H=os.path.dirname(os.path.abspath(__file__)); C=np.load(H+"/clips.npz",allow_pickle=True); NM=[str(x) for x in C["names"]]; IX={n:i for i,n in enumerate(NM)}; PAR=C["parent"].astype(int); NB=len(NM)
ORDER=sorted(range(NB),key=lambda i:-i)      # parents have the higher index
def qmat(q):
    x,y,z,w=np.moveaxis(np.asarray(q,float),-1,0); return np.stack([np.stack([1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],-1),np.stack([2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],-1),np.stack([2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)],-1)],-2)
def qmul(a,b):
    ax,ay,az,aw=np.moveaxis(a,-1,0); bx,by,bz,bw=np.moveaxis(b,-1,0); return np.stack([aw*bx+ax*bw+ay*bz-az*by,aw*by-ax*bz+ay*bw+az*bx,aw*bz+ax*by-ay*bx+az*bw,aw*bw-ax*bx-ay*by-az*bz],-1)
def slerp(a,b,t):
    d=(a*b).sum(-1,keepdims=True); b=np.where(d<0,-b,b); r=a+(b-a)*t; return r/np.linalg.norm(r,axis=-1,keepdims=True)
RQ=C["rest-pose_R"][0].astype(float); RP=C["rest-pose_P"][0].astype(float)
class Skel:
    def __init__(s,leg=.74,spine=.80,arm=.92,sh=.78,hip=.85,neck=.55,hand=1.28,foot=1.12,size=1.0):
        m=np.ones((NB,3))
        for n in NM:
            i=IX[n]
            if n.startswith(("spine","neck")): m[i]=spine
            elif n=="head": m[i]=neck
            elif n.startswith("clavicle"): m[i]=(sh,spine,spine)
            elif n.startswith("upperarm"): m[i]=sh
            elif n.startswith(("lowerarm","hand")): m[i]=arm
            elif n.startswith(("index","middle","pinky","ring","thumb")): m[i]=hand
            elif n.startswith("thigh"): m[i]=(hip,1,1)
            elif n.startswith(("calf","foot")): m[i]=leg
            elif n.startswith("ball"): m[i]=foot
        s.P=RP*m
        for k in "lr":      # three fat fingers: the middle one sits between index and pinky
            s.P[IX["middle_01_"+k]][2]=.010*hand; s.P[IX["index_01_"+k]][2]=.045*hand; s.P[IX["pinky_01_"+k]][2]=-.028*hand
        s.leg=leg; s.size=size; R,p=s.fk(RQ[None],s.P[None]); dy=p[0,IX["ball_l"],1]-.02; s.P[IX["pelvis"]]=s.P[IX["pelvis"]]-np.array([0,0,dy]); s.P=s.P*size; s.R0,s.p0=[x[0] for x in s.fk(RQ[None],s.P[None])]
    @classmethod
    def load(c,name):
        d=np.load(H+"/cast/%s.npz"%name); s=c.__new__(c); s.P=d["P"]; s.R0=d["R0"]; s.p0=d["p0"]; s.leg,s.size=map(float,d["sk"]); s.head=d["head"]; return s
    def fk(s,Q,P):
        M=qmat(Q); T=len(Q); R=np.zeros((T,NB,3,3)); p=np.zeros((T,NB,3))
        for i in ORDER:
            a=PAR[i]
            if a<0: R[:,i]=M[:,i]; p[:,i]=P[:,i]
            else: R[:,i]=R[:,a]@M[:,i]; p[:,i]=p[:,a]+np.einsum("tij,tj->ti",R[:,a],P[:,i])
        return R,p
    def clip(s,name,fr):
        """local rotations + offsets at (fractional, looping) 30 fps frame numbers"""
        A=C[name+"_R"]; B=C[name+"_P"]; n=len(A)-1; f=np.mod(np.asarray(fr,float),n); i=np.floor(f).astype(int); k=(f-i)[:,None]; Q=slerp(A[i].astype(float),A[i+1].astype(float),k[...,None]); P=np.repeat(s.P[None],len(f),0); j=IX["pelvis"]
        d=(B[i,j]*(1-k)+B[i+1,j]*k)-RP[j]; P[:,j]+=d*s.leg*s.size; return Q,P
    def J(s,n): return s.p0[IX[n]].copy()
