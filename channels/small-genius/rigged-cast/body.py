"""people as skinned meshes: lofted bodies, clothes, shoes, hands. Everything is drawn into one painted cloth sheet (atlas) per person plus one face sheet.
Rest pose = arms out (T), Y up, facing +Z, metres. Each vertex follows up to 4 bones."""
import numpy as np, math, os
from skel import Skel, IX, NB
PI=math.pi; AT=2048
R_={"torso":(0,0,1024,1024),"armL":(1024,0,512,512),"armR":(1536,0,512,512),"legL":(1024,512,512,1024),"legR":(1536,512,512,1024),"coat":(0,1024,1024,1024)}
hat=lambda x,c: [max(0.0,1-abs(x-a)/w) for a,w in c]
# how cloth and skin follow the bones, learned by UniRig on our plain body (unirig/learn.py)
_u=os.path.join(os.path.dirname(os.path.abspath(__file__)),"unirig","weights.npz"); UR=dict(np.load(_u)) if os.path.exists(_u) else None
def mixw(a,b,t): return {k:a.get(k,0)*(1-t)+b.get(k,0)*t for k in set(a)|set(b)}
def urow(key,j,i=None,drop=()):
    G=UR[key]; j=min(len(G)-1.001,max(0,j)); a=int(j); f=j-a; q=lambda r: r if i is None else r[int(i)%36]*(1-(i%1))+r[int(i)%36+1]*(i%1); v=q(G[a])*(1-f)+q(G[a+1])*f; return {str(k):float(x) for k,x in zip(UR["names"],v) if x>.02 and not str(k).startswith(drop or ("#",))}
def nrm(v): return v/np.maximum(1e-9,np.linalg.norm(v,axis=-1,keepdims=True))
def lerp(a,b,t): return a+(b-a)*t
def sst(a,b,x): t=min(1,max(0,(x-a)/(b-a))); return t*t*(3-2*t)
class Body:
    def __init__(s,name,sk):
        s.name=name; s.shk=1.0; s.sk=sk; s.k=sk.size; s.V=[]; s.UV=[]; s.F=[]; s.W=[]; s.M=[]; s.I=[]; s.n=0; s.sw={}; s.J={n:sk.p0[i]/sk.size for n,i in IX.items()}
    # ---- colours: small flat swatches in the sheet
    def sc(s,c):
        if c not in s.sw: s.sw[c]=len(s.sw)
        i=s.sw[c]; x=1024+64*(i%16)+32; y=1536+64*(i//16)+32; return (x/AT,1-y/AT)
    def add(s,V,F,UV,W,mat=0,ink=1):
        """W: one dict for all, or a list of dicts"""
        V=np.asarray(V,float); n=len(V); F=np.asarray(F,int); P=V[F]; vol=np.einsum("ij,ij->i",P[:,0]-V.mean(0),np.cross(P[:,1]-V.mean(0),P[:,2]-V.mean(0))).sum()
        if vol<0: F=F[:,::-1]
        if isinstance(UV,str): UV=np.tile(s.sc(UV),(n,1))
        s.V.append(V); s.UV.append(np.asarray(UV,float)); s.F.append(F+s.n); s.M.append(np.full(len(F),mat)); s.I.append(np.full(len(F),ink)); s.n+=n
        if isinstance(W,dict): W=[W]*n
        wi=np.zeros((n,4),int); ww=np.zeros((n,4)); cache={}
        for i,d in enumerate(W):
            q=cache.get(id(d))
            if q is None: it=sorted(((v,IX[k]) for k,v in d.items() if v>1e-4),reverse=True)[:4]; t=sum(a for a,_ in it); q=cache[id(d)]=([b for _,b in it]+[0]*(4-len(it)),[a/t for a,_ in it]+[0]*(4-len(it)))
            wi[i],ww[i]=q
        s.W.append((wi,ww))
    def tube(s,rings,uv,n=20,cap=(1,1),ink=1,mat=0,arc=None):
        """rings: (centre, X axis, Y axis, rx, ry, power, weights). u runs round (.5 = the +Y side). arc=(a0,a1): an open shell is made with add_shell"""
        m=len(rings); V=[]; UV=[]; W=[]; F=[]; col=uv if isinstance(uv,str) else None
        L=[0]
        for a,b in zip(rings,rings[1:]): L.append(L[-1]+np.linalg.norm(np.subtract(b[0],a[0]))+abs(a[3]-b[3])*.3)
        for j,(c,X,Y,rx,ry,pw,w) in enumerate(rings):
            for i in range(n+1):
                t=2*PI*i/n; si,co=-math.sin(t),-math.cos(t); f=lambda q: math.copysign(abs(q)**(2/pw),q); V.append(np.asarray(c)+np.asarray(X)*rx*f(si)*-1+np.asarray(Y)*ry*f(co)); W.append(w(180-360*i/n) if callable(w) else w)
                if not col: x0,y0,ww,hh=uv; UV.append(((x0+ww*(1-i/n))/AT,1-(y0+hh*(L[j]/L[-1]))/AT))
        for j in range(m-1):
            for i in range(n): a=j*(n+1)+i; F+=[(a,a+1,a+n+2),(a,a+n+2,a+n+1)]
        for e,j in ((0,0),(1,m-1)):
            if cap[e]:
                c=len(V); V.append(np.asarray(rings[j][0],float)); W.append(rings[j][6](0) if callable(rings[j][6]) else rings[j][6])
                if not col: UV.append(UV[j*(n+1)+n//2])
                for i in range(n): a=j*(n+1)+i; F.append((c,a+1,a) if e==0 else (c,a,a+1))
        s.add(V,F,col or UV,W,mat,ink)
    def ball(s,c,r,uv,w,n=14,ax=None,ink=1):
        r=np.broadcast_to(np.asarray(r,float),(3,)); A=np.eye(3) if ax is None else ax; V=[];F=[];m=n//2
        for j in range(m+1):
            p=PI*j/m
            for i in range(n+1): t=2*PI*i/n; V.append(np.asarray(c)+A@(r*np.array([math.sin(p)*math.sin(t),math.cos(p),math.sin(p)*math.cos(t)])))
        for j in range(m):
            for i in range(n): a=j*(n+1)+i; F+=[(a,a+1,a+n+2),(a,a+n+2,a+n+1)]
        s.add(V,F,uv,w,0,ink)
    def box(s,c,d,uv,w,ax=None,ink=1,r=.25):
        """soft box: a superellipsoid"""
        d=np.asarray(d,float)/2; A=np.eye(3) if ax is None else ax; V=[];F=[];n=12;m=8; f=lambda q: math.copysign(abs(q)**r,q)
        for j in range(m+1):
            p=PI*j/m
            for i in range(n+1): t=2*PI*(i+.5)/n; V.append(np.asarray(c)+A@(d*np.array([f(math.sin(p))*f(math.sin(t)),f(math.cos(p)),f(math.sin(p))*f(math.cos(t))])))
        for j in range(m):
            for i in range(n): a=j*(n+1)+i; F+=[(a,a+1,a+n+2),(a,a+n+2,a+n+1)]
        s.add(V,F,uv,w,0,ink)
    def rope(s,pts,r,uv,w,n=8,closed=False,ink=1):
        pts=[np.asarray(p,float) for p in pts]; m=len(pts); R=[]
        for j,p in enumerate(pts):
            a=pts[(j-1)%m] if closed or j else p; b=pts[(j+1)%m] if closed or j<m-1 else p; d=nrm(b-a); X=np.cross(d,[0,1,0] if abs(d[1])<.9 else [1,0,0]); X=nrm(X); Y=np.cross(X,d); rr=r[j] if hasattr(r,"__len__") else r; R.append((p,X,Y,rr,rr,2,w[j] if isinstance(w,list) else w))
        if closed: R.append(R[0])
        s.tube(R,uv,n=n,cap=(not closed,not closed),ink=ink)
    def plate(s,P,th,uv,W,ink=1):
        """a thin solid cut from a grid of surface points (rows x cols x [pos,normal])"""
        P0=np.asarray([[q[0] for q in r] for r in P]); Nn=np.asarray([[q[1] for q in r] for r in P]); a,b=P0.shape[:2]; V=np.concatenate([(P0+Nn*th).reshape(-1,3),(P0-Nn*.004).reshape(-1,3)]); F=[]; o=a*b
        for j in range(a-1):
            for i in range(b-1): q=j*b+i; F+=[(q,q+1,q+b+1),(q,q+b+1,q+b),(o+q,o+q+b+1,o+q+1),(o+q,o+q+b,o+q+b+1)]
        ed=[j*b for j in range(a)]+[(a-1)*b+i for i in range(1,b)]+[j*b+b-1 for j in range(a-2,-1,-1)]+[i for i in range(b-2,0,-1)]
        for x,y in zip(ed,ed[1:]+ed[:1]): F+=[(x,y,o+y),(x,o+y,o+x)]
        if not isinstance(uv,str): x0,y0,w,h=uv; g=[((x0+w*i/(b-1))/AT,1-(y0+h*j/(a-1))/AT) for j in range(a) for i in range(b)]; uv=g+g
        if isinstance(W,list): W=W+W
        s.add(V,F,uv,W,0,ink)
    def done(s):
        V=np.concatenate(s.V)*s.k; UV=np.concatenate(s.UV); F=np.concatenate(s.F); M=np.concatenate(s.M); I=np.concatenate(s.I); wi=np.concatenate([w[0] for w in s.W]); ww=np.concatenate([w[1] for w in s.W])
        key=np.round(V*5000).astype(int); off=np.zeros(len(V),int); k=0
        for q,v in enumerate(s.V): off[k:k+len(v)]=q; k+=len(v)
        _,weld=np.unique(np.c_[key,off],axis=0,return_inverse=True); weld=weld.ravel(); return dict(V=V,UV=UV,F=F,M=M,I=I,wi=wi,ww=ww,weld=weld)

PROF=[(-.085,.035,.035),(-.075,.085,.075),(-.045,.125,.103),(0,.140,.115),(.05,.139,.115),(.13,.134,.112),(.24,.146,.115),(.33,.152,.110),(.39,.138,.098),(.428,.095,.08),(.45,.052,.052)]      # height over the hip joint, half width, half depth
class Person(Body):
    def __init__(s,name,bulk=1.0,belly=0.0,depth=1.0,armr=1.0,legr=1.0,head=(.245,.25,.238),skin="#f3cfae",**sk):
        super().__init__(name,Skel(**sk)); s.bulk=bulk; s.belly=belly; s.depth=depth; s.ar=armr; s.lr=legr; s.hr=np.array(head); s.skin=skin; J=s.J; s.hip=J["thigh_l"][1]; s.yb=s.hip-.085; s.yt=s.hip+.45; s.hc=J["head"]+np.array([0,s.hr[1]*.80,.022]); s.sc(skin)
        s.lvl=[("pelvis",s.hip+.0),("spine_01",J["spine_01"][1]+.03),("spine_02",J["spine_02"][1]+.04),("spine_03",J["spine_03"][1]+.05)]
    def tw(s,y,u=0.0):
        m=s.tw0(y); return mixw(m,urow("torso",25*(s.yt-y)/(s.yt-s.yb),((180-u)%360)/10),.65) if UR else m
    def tw0(s,y):
        L=s.lvl
        if y<=L[0][1]: return {"pelvis":1}
        for (a,ya),(b,yb) in zip(L,L[1:]):
            if y<yb: t=sst(ya,yb,y); return {a:1-t,b:t}
        return {"spine_03":1}
    def tr(s,y,off=0.0):
        """torso section at a height: centre z, half width, half depth"""
        h=y-s.hip; P=PROF; h=min(max(h,P[0][0]),P[-1][0]); i=max(j for j in range(len(P)-1) if P[j][0]<=h); a,b=P[i],P[i+1]; t=(h-a[0])/(b[0]-a[0]); rx=lerp(a[1],b[1],t)*s.bulk; rz=lerp(a[2],b[2],t)*s.bulk**.8*s.depth; B=s.belly*math.exp(-((h-.10)/.13)**2); return -.018+B*.55,rx+B*.45+off,rz+B*.55+off
    def surf(s,u,y,off=0.0):
        """point and normal on the torso: u = angle in degrees from the front, + = the person's left"""
        def P(u,y): z,rx,rz=s.tr(y,off); a=math.radians(u); f=lambda q: math.copysign(abs(q)**(2/2.35),q); return np.array([rx*f(math.sin(a)),y,z+rz*f(math.cos(a))])
        p=P(u,y); n=nrm(np.cross(P(u+2,y)-P(u-2,y),P(u,y+.01)-P(u,y-.01))); n=n if n@(p-np.array([0,y,-.018]))>0 else -n; return p,n
    def patch(s,u0,u1,y0,y1,th,uv,off=0.0,nu=5,ny=5,ink=1,shape=None):
        """a piece of cloth or metal lying on the torso"""
        G=[];W=[]
        for j in range(ny):
            y=lerp(y1,y0,j/(ny-1)); r=[]
            for i in range(nu): k=i/(nu-1); a,b=(u0,u1) if shape is None else shape(j/(ny-1)); r.append(s.surf(lerp(a,b,k),y,off)); W.append(s.tw(y,lerp(a,b,k)))
            G.append(r)
        s.plate(G,th,uv,W,ink)
    def torso(s,uv="torso",off=0.0,y0=None,y1=None):
        ys=np.linspace(y0 or s.yb,y1 or s.yt,26); s.tube([(np.array([0,y,s.tr(y,off)[0]]),[1,0,0],[0,0,1],s.tr(y,off)[1],s.tr(y,off)[2],2.35,(lambda u,y=y:s.tw(y,u))) for y in ys[::-1]],R_[uv] if uv in R_ else uv,n=36); s.ty=(ys[-1],ys[0])
    def leg(s,uv,r=(.088,.072,.060,.062),end=.0,off=0.0,n=20,barefrom=None):
        """trouser legs; r = thigh, knee, shin, hem"""
        for k,sx in (("l",1),("r",-1)):
            a,b,c=(s.J[x+k] for x in ("thigh_","calf_","foot_")); R=[]; L=1.0
            for j in range(19):
                t=j/18; y=lerp(a[1]+.03,c[1]-.012+end,t); kk=(a[1]-y)/(a[1]-b[1]); ctr=lerp(a,b,min(1,max(0,kk))) if y>b[1] else lerp(b,c,(b[1]-y)/(b[1]-c[1])); ctr=np.array([ctr[0]+sx*.004*s.lr,y,ctr[2]*.6]); q=t*3; i=min(2,int(q)); rr=lerp(r[i],r[i+1],q-i)*s.lr+off
                g=1-sst(a[1]-.075,a[1]+.03,y); rr*=.50+.50*g; ctr[0]*=.80+.20*g; w1=1-sst(a[1]-.055,a[1]+.045,y); w2=1-sst(b[1]-.05,b[1]+.05,y); W={"pelvis":1-w1,"thigh_"+k:w1*(1-w2),"calf_"+k:w1*w2}; W=mixw(W,urow("leg_"+k,j,drop=("foot",)),.75) if UR else W; R.append((ctr,[1,0,0],[0,0,1],rr*.95,rr*1.03,2.1,W))
            s.tube(R,R_["leg"+k.upper()] if uv=="leg" else uv,n=n)
    def arm(s,uv,r=(.058,.052,.047,.041),to=1.0,off=0.0,frm=-.06,n=18,k2="lr",inner=None):
        """a sleeve (or the bare arm) from inside the shoulder to 'to' (1 = wrist)"""
        for k,sx in (("l",1),("r",-1)):
            if k not in k2: continue
            a,b,c=(s.J[x+k] for x in ("upperarm_","lowerarm_","hand_")); x0=abs(a[0])+frm; x1=lerp(abs(a[0]),abs(c[0]),to); R=[]; N=20
            for j in range(N+1):
                x=lerp(x0,x1,j/N); t=(x-abs(a[0]))/(abs(c[0])-abs(a[0])); ctr=lerp(a,b,(x-abs(a[0]))/(abs(b[0])-abs(a[0]))) if x<abs(b[0]) else lerp(b,c,(x-abs(b[0]))/(abs(c[0])-abs(b[0]))); ctr=np.array([sx*x,ctr[1] if t>0 else a[1]+t*.02,ctr[2]]); q=min(2.999,max(0,t)*3); i=int(q); rr=lerp(r[i],r[i+1],q-i)*s.ar+off
                if t<0: rr*=1+t*1.2
                w1=sst(abs(a[0])-.045,abs(a[0])+.03,x); w2=sst(abs(b[0])-.045,abs(b[0])+.045,x); W={"clavicle_"+k:(1-w1)*.5,"spine_03":(1-w1)*.5,"upperarm_"+k:w1*(1-w2),"lowerarm_"+k:w1*w2}; W=mixw(W,urow("arm_"+k,20*(t*.531+.06)/.591),.75) if UR else W; R.append((ctr,[0,0,-sx],[0,1,0],rr,rr,2.1,W))
            s.tube(R,R_["arm"+k.upper()] if uv=="arm" else uv,n=n)
    def cuff(s,c,t=.93,w=.03,r=.047):
        for k,sx in (("l",1),("r",-1)):
            b,e=s.J["lowerarm_"+k],s.J["hand_"+k]; W={"lowerarm_"+k:1}; s.tube([(lerp(b,e,t+d),[0,0,-sx],[0,1,0],(r+q)*s.ar,(r+q)*s.ar,2.1,W) for d,q in ((-w*2,-.004),(-w*1.8,.002),(w*1.6,.002),(w*1.8,-.004))],c,n=16)
    def hands(s,c=None,nails=None,fat=1.0):
        c=c or s.skin
        for k,sx in (("l",1),("r",-1)):
            h=s.J["hand_"+k]; mc=s.J["middle_01_"+k]; D=nrm(mc-h); L=np.linalg.norm(mc-h); W={"hand_"+k:1}; Wa={"hand_"+k:.6,"lowerarm_"+k:.4}; zc=lambda t: lerp(0,.004,t)
            s.tube([(h+D*(L*t)+np.array([0,-.002,z]),[0,0,-sx],[0,1,0],a*fat,b*fat,2.5,Wa if t<0 else W) for t,a,b,z in ((-.30,.026,.025,0),(0,.030,.026,0),(.25,.046,.029,.006),(.6,.058,.031,.008),(.92,.060,.029,.008),(1.08,.052,.022,.008),(1.14,.030,.012,.008))],c,n=16)
            for f,r in (("index",.0185),("middle",.0195),("pinky",.0175)):
                q=[s.J["%s_0%d_%s"%(f,i,k)] for i in (1,2,3)]+[s.J["%s_04_leaf_%s"%(f,k)]]; b=["hand_"+k]+["%s_0%d_%s"%(f,i,k) for i in (1,2,3)]; R=[]; d0=nrm(q[1]-q[0]); e=q[3]; 
                for p,w,rr in ((q[0]-d0*.02,{b[0]:1},.9),(q[0],{b[0]:.5,b[1]:.5},1),(lerp(q[0],q[1],.5),{b[1]:1},1.02),(q[1],{b[1]:.5,b[2]:.5},1.04),(lerp(q[1],q[2],.5),{b[2]:1},1.02),(q[2],{b[2]:.5,b[3]:.5},1),(lerp(q[2],e,.6),{b[3]:1},.97),(lerp(q[2],e,1.0),{b[3]:1},.8),(lerp(q[2],e,1.2),{b[3]:1},.4)): R.append((p,[0,0,-sx],[0,1,0],r*rr*fat,r*rr*fat,2,w))
                s.tube(R,c,n=12)
            q=[s.J["thumb_0%d_%s"%(i,k)] for i in (1,2,3)]+[s.J["thumb_04_leaf_"+k]]; b=["hand_"+k]+["thumb_0%d_%s"%(i,k) for i in (1,2,3)]; R=[]
            d=nrm(q[3]-q[0]); X=nrm(np.cross(d,[0,1,0])); Y=np.cross(X,d)
            for p,w,rr in ((q[0]-d*.012,{b[0]:1},1.0),(q[0],{b[0]:.5,b[1]:.5},1.25),(lerp(q[0],q[1],.6),{b[1]:1},1.25),(q[1],{b[1]:.5,b[2]:.5},1.12),(lerp(q[1],q[2],.5),{b[2]:1},1.05),(q[2],{b[2]:.5,b[3]:.5},1.0),(lerp(q[2],q[3],.7),{b[3]:1},.95),(q[3],{b[3]:1},.75),(lerp(q[2],q[3],1.2),{b[3]:1},.35)): R.append((p,X,Y,.0195*rr*fat,.0195*rr*fat,2,w))
            s.tube(R,c,n=12)
    # ---- feet. Every shoe: a sole that rolls at the ball of the foot, an upper, and what belongs to it
    def foot(s,kind,c="#2a2426",sole="#15110f",c2="#ffffff",w=1.0,ln=1.0):
        for k,sx in (("l",1),("r",-1)):
            f=s.J["foot_"+k]; b=s.J["ball_"+k]; x0=f[0]+sx*.006; z0=f[2]-.052*ln; z1=b[2]+.092*ln; zb=b[2]
            def W(z): t=sst(zb-.035,zb+.03,z); return {"foot_"+k:1-t,"ball_"+k:t}
            half=lambda t: w*(.034+.016*math.sin(PI*min(1,t*1.15))**.8+.012*sst(.45,.75,t))*math.sqrt(max(0,1-max(0,(t-.80)/.2)**2.2))*math.sqrt(max(0.0,1-max(0,(.14-t)/.14)**2.2))+.004
            def slab(y0,y1,g,col,n=22,lift=0):
                T=[0,.02,.06,.14,.26,.4,.52,.62,.7,.78,.86,.93,.98,1]; s.tube([(np.array([x0+sx*.006*t,(y0+y1)/2+lift*max(0,t-.7),lerp(z0,z1,t)]),[1,0,0],[0,1,0],half(t)+g,(y1-y0)/2,5,W(lerp(z0,z1,t))) for t in T],col,n=n)
            def upper(col,hts,y0,n=22,g=0,t0=0,t1=1,T=(0,.02,.07,.16,.28,.4,.52,.62,.72,.82,.9,.96,1)):
                R=[]
                for t in T:
                    if not t0<=t<=t1: continue
                    q=t*(len(hts)-1); i=min(len(hts)-2,int(q)); h=lerp(hts[i],hts[i+1],q-i); h=h*math.sqrt(max(.02,1-max(0,(t-.84)/.17)**2))*math.sqrt(max(.05,1-max(0,(.1-t)/.11)**2)); R.append((np.array([x0+sx*.006*t,y0+h*.40,lerp(z0+.004,z1-.004,t)]),[1,0,0],[0,1,0],half(t)-.004+g,h*.62,2.6,W(lerp(z0,z1,t))))
                s.tube(R,col,n=n)
            def shaft(col,h,r,y0=.05,r2=None):
                r=r*s.shk; r2=r2*s.shk if r2 else None; s.tube([(np.array([x0-sx*.003,y,lerp(f[2]+.008,f[2]*.5+.004,min(1,(y-y0)/.16))]),[1,0,0],[0,0,1],lerp(r,r2 or r,(y-y0)/h),lerp(r*1.2,r2 or r,(y-y0)/h),2.1,{"foot_"+k:1-sst(f[1]-.03,f[1]+.05,y),"calf_"+k:sst(f[1]-.03,f[1]+.05,y)}) for y in np.linspace(y0,y0+h,8)],col,n=16)
            def lace(col,ys): 
                for t,h in ys: z=lerp(z0,z1,t); s.rope([np.array([x0+e*.026,h-.006*abs(e),z+.002]) for e in (-1,-.5,0,.5,1)],.0042,col,W(z),n=6)
            if kind=="boot":
                slab(0,.026,.005,sole); slab(0,.034,.0,sole); upper(c,(.105,.115,.105,.085,.075,.070,.05),.022); shaft(c,.13,.047,.06,.053); s.tube([(np.array([x0,y,f[2]*.5+.004]),[1,0,0],[0,0,1],.056*s.shk,.056*s.shk,2.1,{"calf_"+k:1}) for y in (.172,.178,.196,.202)],c2,n=16); lace("#d9c9a0",((.40,.112),(.48,.101),(.56,.092)))
            elif kind=="oxford":
                slab(0,.016,.005,sole); s.box((x0,.014,z0+.034),(.074*w,.028,.066),sole,W(z0)); upper(c,(.072,.080,.080,.070,.060,.054,.040),.014); shaft(c2,.08,.033,.05,.031); upper(c2 if False else c,(.0,.0,.084,.078,.0,.0,.0),.016,t0=.28,t1=.62,g=.002,T=(.28,.34,.46,.56,.62)); lace("#1c1411",((.40,.083),(.48,.078)))
            elif kind=="sneaker":
                slab(0,.030,.007,"#f7f3ea"); slab(.012,.020,.0095,sole); upper(c,(.085,.090,.088,.076,.064,.056,.044),.024); shaft("#f7f3ea",.085,.035,.06,.033); slab(.026,.052,-.001,"#f7f3ea") if False else None; upper("#f7f3ea",(.0,0,0,.0,.060,.058,.047),.024,t0=.82,t1=1,g=.0025,T=(.82,.84,.9,.96,1)); lace("#ffffff",((.38,.107),(.45,.100),(.52,.092),(.59,.084)))
                for e in (-1,1): s.box((x0+e*.048*w,.052,f[2]+.055),(.006,.030,.050),c2,W(f[2]),ink=0)
            elif kind in ("flipflop","slipper","bare"):
                top=.0 if kind=="bare" else .024
                if top: slab(0,top,.009,c); slab(top-.005,top+.001,.006,c2)
                sk=s.skin; y=top
                T=(0,.02,.07,.16,.28,.4,.52,.62,.70,.76,.80); upper(sk,(.070,.074,.070,.056,.044,.034,.022),y,T=T); shaft(sk,.12,.034,y+.04,.036)
                for i,(dx,r,zz) in enumerate(() if kind=="slipper" else ((-.030,.0155,.0),(-.008,.0120,.004),(.009,.0110,-.004),(.024,.0100,-.013),(.037,.0092,-.025))): zt=z1-.034+zz; s.ball((x0+sx*(dx*1.02+.004)*1.0,y+r*.95,zt),(r*.95,r,r*1.7),sk,W(z1),n=10)
                if kind=="flipflop":
                    a=np.array([x0-sx*.016,y+.004,z1-.040]); b=np.array([x0-sx*.014,y+.046,z1-.082])
                    for e,zz in ((1,-.15),(-1,-.15)): q=np.array([x0+e*.052,y+.004,z1-.150]); m=np.array([x0+e*.040,y+.047,z1-.112]); s.rope([b,lerp(b,m,.5)+[0,.006,0],m,lerp(m,q,.6)+[e*.008,0,0],q],(.008,.009,.010,.010,.008),c2,[W(p[2]) for p in (b,b,m,q,q)],n=8)
                    s.rope([a,lerp(a,b,.5)+[0,.004,.004],b],.0055,c2,W(z1),n=8)
                elif kind=="slipper": upper(c2,(0,0,0,.070,.066,.058,.042),y-.002,t0=.46,t1=1,g=.007,T=(.46,.48,.56,.66,.76,.86,.94,1))
    # ---- head
    def head(s,neck=.046):
        c=s.hc; r=s.hr; n=40; m=28; V=[];UV=[];F=[]
        for j in range(m+1):
            th=PI*j/m
            for i in range(n+1):
                a=2*PI*i/n; d=np.array([math.sin(th)*math.cos(a),math.sin(th)*math.sin(a),math.cos(th)]); jaw=1-.05*max(0,-d[1]); V.append(c+r*d*np.array([jaw,1,1])); deg=math.degrees(th); q=deg/100*.43 if deg<100 else .43+(deg-100)/80*.05; UV.append((.5+q*math.cos(a),.5+q*math.sin(a)))
        for j in range(m):
            for i in range(n): a=j*(n+1)+i; F+=[(a,a+n+1,a+n+2),(a,a+n+2,a+1)]
        s.add(V,F,UV,{"head":1},1)
        a=np.array([0,s.yt-.05,-.03]); b=c+np.array([0,-r[1]*.75,-.02]); s.tube([(lerp(a,b,t),[1,0,0],[0,0,1],neck*(1.12-.12*t),neck*(1.12-.12*t),2,{"spine_03":1-sst(.1,.5,t)if t<.5 else 0,"neck_01":sst(.1,.5,t)*(1-sst(.6,1,t)),"head":sst(.6,1,t)}) for t in np.linspace(0,1,7)],s.skin,n=16)
    def hd(s,az,el,off=0.0):
        """a point on the head: az degrees from the nose to the person's left, el up; plus its normal"""
        a,e=math.radians(az),math.radians(el); d=np.array([math.cos(e)*math.sin(a),math.sin(e),math.cos(e)*math.cos(a)]); n=nrm(d/s.hr); return s.hc+s.hr*d+n*off,n
    def ears(s,r=.048):
        for e in (-1,1): p,n=s.hd(e*92,-6,.008); s.ball(p,(.020,r,r*.72),s.skin,{"head":1},n=12)
    def cap_hair(s,col,line,off=.012,bump=0.0,nb=9,n=44,m=14,base=None):
        """hair as a shell: line(az) = how far down (elevation, degrees) it grows"""
        V=[];F=[]; rng=np.random.default_rng(3); ph=rng.random(4)*6
        for j in range(m+1):
            for i in range(n+1):
                az=-180+360*i/n; lo=line(az); el=lerp(90,lo,j/m); o=off*min(1,(m-j)/1.6+.12)+bump*(.5+.5*math.sin(math.radians(az)*nb+ph[0]+2*math.sin(el*.07+ph[1])))*math.sin(PI*min(1,j/m+.15)) ; V.append(s.hd(az,el,max(.002,o))[0])
        for j in range(m):
            for i in range(n): a=j*(n+1)+i; F+=[(a,a+1,a+n+2),(a,a+n+2,a+n+1)]
        s.add(V,F,col,{"head":1})
    def tuft(s,col,az,el,L,r,dr,n=8,curl=.0):
        p,nn=s.hd(az,el,-.01); d=nrm(np.asarray(dr,float)); pts=[p+nn*L*t*.6+d*L*t*t+np.array([0,0,0])+np.array([curl*math.sin(t*3),0,0]) for t in (0,.18,.36,.54,.72,.86,.96,1)]; s.rope(pts,[r,r*1.12,r*1.08,r*.94,r*.72,r*.50,r*.28,r*.08],col,{"head":1},n=n)
    def curls(s,col,spots,r):
        for az,el in spots: p,n=s.hd(az,el,r*.25); s.ball(p,r,col,{"head":1},n=10)
    def ringpts(s,c,r,A,n=20,a0=0,a1=360): return [np.asarray(c)+A@np.array([r[0]*math.cos(math.radians(a0+(a1-a0)*i/n)),r[1]*math.sin(math.radians(a0+(a1-a0)*i/n)),0]) for i in range(n+(0 if a1-a0==360 else 1))]
    def glasses(s,col="#20191a",r=.062,y=2,az=20,sq=1.0):
        W={"head":1}; A=[]
        for e in (-1,1):
            p,n=s.hd(e*az,y,.016); Z=nrm(n*np.array([.6,.2,1])); X=nrm(np.cross([0,1,0],Z)); M=np.stack([X,np.cross(Z,X),Z],1); pts=s.ringpts(p,(r,r*sq),M,n=22); s.rope(pts,.0062,col,W,n=6,closed=True,ink=0); A.append((p,M))
        a,b=A[0],A[1]; s.rope([a[0]+a[1]@[r,0.01,0],lerp(a[0]+a[1]@[r,0,0],b[0]-b[1]@[r,0,0],.5)+[0,.016,.008],b[0]-b[1]@[r,-.01,0]],.006,col,W,n=6,ink=0)
        for (p,M),e in zip(A,(-1,1)): q,_=s.hd(e*90,3,.006); s.rope([p+M@[e*r,.01,0],s.hd(e*62,4,.012)[0],q],.005,col,W,n=6,ink=0)
    def guardcap(s,col,band,visor="#15131a",badge="#f2c14a",tilt=-6,sc=1.0,up=.52):
        W={"head":1}; c=s.hc+np.array([0,s.hr[1]*up,-.006]); r=s.hr[0]*sc; t=math.radians(tilt); A=np.array([[1,0,0],[0,math.cos(t),-math.sin(t)],[0,math.sin(t),math.cos(t)]]); P=lambda h,k,z=0: (c+A@np.array([0,h,z]),A@[1,0,0],A@[0,0,1],r*k,r*k*.98,2)
        s.tube([(*P(h,k,z),W) for h,k,z in ((0,.955,0),(.004,.985,0),(.052,.985,0),(.056,.96,0))],band,n=32); s.tube([(*P(h,k,z),W) for h,k,z in ((.050,.96,0),(.060,1.0,0),(.085,1.17,.004),(.104,1.24,.008),(.120,1.20,.006),(.136,1.02,.0),(.146,.70,-.01),(.150,.2,-.01))],col,n=32)
        G=[]      # visor
        for j in range(5):
            q=j/4; row=[]
            for i in range(17): a=math.radians(-62+124*i/16); L=.085*math.cos(math.radians(-62+124*i/16)*.9)**.7; p=np.array([math.sin(a)*(r*.97+L*q*.6),.008-.030*q*q-.012*q,math.cos(a)*r*.96+L*q]); row.append((c+A@p,A@nrm(np.array([0,1,.3*q]))))
            G.append(row)
        s.plate(G,.007,visor,W)
        p=c+A@np.array([0,.085,r*1.13]); s.ball(p,(.026,.030,.010),badge,W,n=10); s.rope([c+A@np.array([r*1.005*math.sin(math.radians(a)),.014,r*1.0*math.cos(math.radians(a))]) for a in range(-64,65,8)],.0065,badge,W,n=6,ink=0)
    def ballcap(s,col,col2,back=False,el=20,up=.36):
        W={"head":1}; e=-1 if back else 1; s.cap_hair(col,lambda az: el if not back else 24,off=.016,m=12); r=s.hr; G=[]; c=s.hc+np.array([0,r[1]*up,0])
        for j in range(5):
            q=j/4; row=[]
            for i in range(15): a=math.radians(-52+104*i/14); L=.115*math.cos(a*1.1)**.6; k=.955; row.append((c+np.array([math.sin(a)*(r[0]*k+.012+L*q*.35),.0-.028*q*q,e*(math.cos(a)*(r[2]*k+.012)+L*q)]),nrm(np.array([0,1,e*.25*q]))))
            G.append(row)
        s.plate(G,.008,col2,W); s.ball(s.hd(0,90,.018)[0],(.014,.008,.014),col2,W,n=8)
    # ---- things people wear
    def belt(s,c="#231a16",buckle="#e5b94b",y=.045,h=.030,off=.012):
        y0=s.hip+y; R=[]
        for yy,o in ((y0-h/2,off-.010),(y0-h/2+.003,off),(y0+h/2-.003,off),(y0+h/2,off-.010)): z,rx,rz=s.tr(yy,o); R.append((np.array([0,yy,z]),[1,0,0],[0,0,1],rx,rz,2.35,(lambda u:s.tw(y0,u))))
        s.tube(R,c,n=36,cap=(0,0))
        if buckle: p,n=s.surf(0,y0,off); s.box(p+n*.004,(.044,.034,.014),buckle,s.tw(y0),r=.4)
        s.by=y0
    def onbelt(s,u,d,c,dy=0.0,r=.35,off=.028): p,n=s.surf(u,s.by+dy,off); X=nrm(np.cross([0,1,0],n)); A=np.stack([X,np.cross(n,X),n],1); s.box(p,d,c,s.tw(s.by),ax=A,r=r); return p,A
    def collar(s,c,off=.010,open_=16,h=.052,y=-.012,point=.055):
        """two folded wings round the neck"""
        yb=s.yt+y
        for e in (-1,1):
            G=[]; W=[]
            for j in range(5):
                q=j/4; row=[]
                for i in range(12):
                    k=i/11; a=math.radians(lerp(180,open_*.45+open_*.8*q,k)); rr=lerp(.056,.078+.028*k,q**.8); yy=yb+lerp(.030,-.016-point*max(0,k-.45)/.55,q); p=np.array([e*rr*math.sin(a)*1.02,yy,-.024+rr*math.cos(a)*(1.0+.18*q)]); n=nrm(np.array([e*math.sin(a),.75,math.cos(a)])); row.append((p,n)); W.append({"spine_03":1} if q>.3 else {"spine_03":.7,"neck_01":.3})
                G.append(row if e>0 else row)
            s.plate(G,.008,c,W)
    def tie(s,c,knot=None,y1=.10,w=1.0,off=.010):
        s.box(s.surf(0,s.yt-.052,.016)[0],(.040*w,.036,.026),knot or c,{"spine_03":1},r=.6); a=s.yt-.066; b=s.hip+y1; s.patch(0,0,b,a,.009,c,off=off,nu=5,ny=12,shape=lambda t:((-5-5*w*t)*(1 if t<.9 else (1-t)/.1),(5+5*w*t)*(1 if t<.9 else (1-t)/.1)))
    def badge(s,u=34,y=.335,c="#f2c14a",off=.008):
        p,n=s.surf(u,s.hip+y,off); X=nrm(np.cross([0,1,0],n)); A=np.stack([X,np.cross(n,X),n],1); s.box(p+A@[0,.004,.004],(.040,.044,.012),c,s.tw(s.hip+y),ax=A,r=.55); s.ball(p+A@[0,.004,.011],(.010,.010,.005),"#c8862a",s.tw(s.hip+y),n=8)
    def pocket(s,u,y,w,h,c,flap=None,off=.004,pens=()):
        s.patch(u-w/2,u+w/2,s.hip+y-h/2,s.hip+y+h/2,.007,c,off=off,nu=5,ny=4)
        if flap: s.patch(u-w/2-.6,u+w/2+.6,s.hip+y+h/2-.018,s.hip+y+h/2+.008,.011,flap,off=off,nu=5,ny=3)
        for i,pc in enumerate(pens): p,n=s.surf(u-w*.22+i*w*.2,s.hip+y+h/2+.004,off+.008); s.rope([p-[0,.02,0],p+[0,.026,0]],.0052,pc,s.tw(s.hip+y),n=6)
    def epaulettes(s,c,stripe=None):
        for k,e in (("l",1),("r",-1)): a=s.J["upperarm_"+k]; s.box((e*(abs(a[0])*.80),s.yt-.014+.012*s.bulk-.004,a[2]+.012),(.085,.012,.046),c,{"spine_03":.6,"clavicle_"+k:.4},ax=np.array([[1,e*.25,0],[-e*.25,1,0],[0,0,1.0]]),r=.35)
    def watch(s,k="l",c="#3a2a22",face="#f6f1e0",r=.036):
        e=1 if k=="l" else -1; a,b=s.J["lowerarm_"+k],s.J["hand_"+k]; W={"lowerarm_"+k:1}; p=lerp(a,b,.93); s.tube([(p+[e*d,0,0],[0,0,-e],[0,1,0],(r+q)*s.ar,(r+q)*s.ar,2,W) for d,q in ((-.012,-.004),(-.010,.002),(.010,.002),(.012,-.004))],c,n=16); s.tube([(p+[0,(r+d)*s.ar,0],[1,0,0],[0,0,1],q,q,2,W) for d,q in ((0,.021),(.009,.021),(.011,.016))],"#d9b45a",n=14); s.tube([(p+[0,(r+d)*s.ar,0],[1,0,0],[0,0,1],q,q,2,W) for d,q in ((.009,.016),(.0125,.016))],face,n=14,ink=0)
    def coat(s,c="coat",y0=-.36,open_=17,off=.020,flare=.045,lapel=None,n=40):
        """an open coat: a solid C-shaped shell that follows the hips and thighs"""
        ys=np.linspace(s.yt-.030,s.hip+y0,24); O=[];In=[];W=[]
        for y in ys:
            yy=max(y,s.hip-.02); z,rx,rz=s.tr(yy,off); dn=max(0,s.hip+.06-y); rx+=flare*dn*2.2; rz+=flare*dn*2.0; op=open_*(1+.5*sst(s.hip+.15,s.hip-.3,y) if False else 1+1.1*sst(0,.4,dn)); 
            if y>s.yt-.14: op=max(op,open_+ (y-(s.yt-.14))*120)
            for i in range(n+1):
                a=math.radians(op+(360-2*op)*i/n); f=lambda q: math.copysign(abs(q)**(2/2.35),q); fold=.006*math.sin(a*9)*min(1,dn*4); d=np.array([math.sin(a),0,math.cos(a)]); p=np.array([(rx+fold)*f(d[0]),y,z+(rz+fold)*f(d[2])]); O.append(p); In.append(p-d*.012)
                sd=np.clip(d[0]*2.2,-1,1); leg=sst(.02,.32,dn)*.62; w=dict(s.tw(yy,math.degrees(a))); w={k_:v*(1-leg) for k_,v in w.items()}; w["thigh_l"]=leg*(.5+.5*sd); w["thigh_r"]=leg*(.5-.5*sd); W.append(w)
        V=np.array(O+In); N=len(O); m=len(ys); F=[]; b=n+1
        for j in range(m-1):
            for i in range(n): q=j*b+i; F+=[(q,q+b+1,q+1),(q,q+b,q+b+1),(N+q,N+q+1,N+q+b+1),(N+q,N+q+b+1,N+q+b)]
        ed=[j*b for j in range(m)]+[(m-1)*b+i for i in range(1,b)]+[j*b+b-1 for j in range(m-2,-1,-1)]+[i for i in range(b-2,0,-1)]
        for x,y in zip(ed,ed[1:]+ed[:1]): F+=[(x,y,N+y),(x,N+y,N+x)]
        x0,y0_,w_,h_=R_["coat"]; g=[((x0+w_*i/n)/AT,1-(y0_+h_*j/(m-1))/AT) for j in range(m) for i in range(n+1)]; s.add(V,F,(g+g) if c=="coat" else c,W+W); s.cy=(ys[0],ys[-1])
        if lapel:
            for e in (-1,1): s.patch(0,0,s.hip+.17,s.yt-.045,.010,lapel,off=off+.004,nu=4,ny=9,shape=lambda t,e=e:(e*(open_+1.5),e*(open_+ (34*(1-t)+4 if t>.18 else 24+70*t))))
