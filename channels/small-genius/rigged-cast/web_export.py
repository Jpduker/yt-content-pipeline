"""hands the shared film to kit 1 (cartoon-shorts-kit): python web_export.py -> winklore/public/pink-cell"""
import os, json, shutil, numpy as np
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); W = os.path.abspath(H + "/../pipeline-compare/winklore"); O = W + "/public/pink-cell"; os.makedirs(O, exist_ok=True)
class Bin:
    def __init__(s): s.b = []; s.n = 0
    def add(s, a): a = np.ascontiguousarray(a); r = [s.n, int(a.size), {"f": "f32", "u": "u32" if a.dtype.itemsize == 4 else "u8"}[a.dtype.kind]]; d = a.tobytes(); d += b"\0" * (-len(d) % 4); s.b.append(d); s.n += len(d); return r
    def save(s, p, h): open(p + ".bin", "wb").write(b"".join(s.b)); json.dump(h, open(p + ".json", "w"))
f4, u4 = np.float32, np.uint32
def nrmv(V, F, ix, n): fn = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]]); N = np.zeros((n, 3)); [np.add.at(N, ix[F[:, k]], fn) for k in range(3)]; return N / np.maximum(1e-12, np.linalg.norm(N, axis=1, keepdims=True))
# the world
wz = np.load(H + "/world/world.npz"); wj = json.load(open(H + "/world/world.json")); b = Bin(); G = {g: [dict(m=m, v=b.add(wz["%s|%d|v" % (g, i)]), n=b.add(wz["%s|%d|n" % (g, i)]), u=b.add(wz["%s|%d|u" % (g, i)]), f=b.add(wz["%s|%d|f" % (g, i)].astype(u4))) for i, m in enumerate(L)] for g, L in wj["groups"].items()}; b.save(O + "/world", dict(groups=G, mats=wj["mats"]))
for f in os.listdir(H + "/world"):
    if f.endswith(".png"): shutil.copy(H + "/world/" + f, O + "/" + f)
# the cast
for f in os.listdir(H + "/cast"):
    if not f.endswith(".npz") or f[0] == "_": continue
    n = f[:-4]; d = np.load(H + "/cast/" + f); V, F, w = d["V"], d["F"], d["weld"]; N = nrmv(V, F, np.arange(len(V)), len(V)); Nw = nrmv(V, F, w, w.max() + 1)[w]; N = np.where(((N * Nw).sum(1) > .6)[:, None], Nw, N); o = np.argsort(d["M"], kind="stable"); F = F[o]; b = Bin(); wi = d["wi"]; ww = d["ww"]
    h = dict(k=int(wi.shape[1]), nb=len(d["R0"]), split=int((d["M"] == 0).sum()) * 3, v=b.add(V.astype(f4)), n=b.add(N.astype(f4)), ni=b.add(Nw.astype(f4)), u=b.add(d["UV"].astype(f4)), f=b.add(F.astype(u4)), ink=b.add(F[d["I"][o] > 0].astype(u4)), wi=b.add(wi.astype(u4)), ww=b.add(ww.astype(f4)), R0=b.add(d["R0"].astype(f4)), p0=b.add(d["p0"].astype(f4)), head=d["head"].tolist()); b.save(O + "/cast_" + n, h)
    for t in ("body", "face"): shutil.copy(H + "/cast/%s_%s1.png" % (n, t), O + "/%s_%s.png" % (n, t))
# the acting
F = json.load(open(H + "/film/30/film.json"))
for s in F["shots"]:
    z = np.load(H + "/film/30/%02d.npz" % s["i"]); b = Bin(); s["data"] = dict(M=b.add(z["M"]), C=b.add(z["C"]), led=b.add(z["led"].astype(np.uint8)) if "led" in z else None, a=[dict(R=b.add(z["R%d" % k]), p=b.add(z["p%d" % k]), c=b.add(z["c%d" % k])) for k in range(len(s["actors"]))]); open(O + "/s%02d.bin" % s["i"], "wb").write(b"".join(b.b))
json.dump(F, open(O + "/film.json", "w"))
# photo textures as light-and-dark only: the colour comes from the set
T = os.path.abspath(H + "/../pipeline-compare/ours/storykit/textures")
for n in ("white_plaster_rough_01", "concrete_wall_006", "concrete_pavement", "red_brick", "asphalt_02", "weathered_planks", "park_dirt"):
    x = np.asarray(Image.open(T + "/%s/Diffuse.jpg" % n).convert("RGB").resize((1024, 1024), Image.LANCZOS), float) / 255; y = (x ** 2.2) @ [.2126, .7152, .0722]; y = np.clip(y / y.mean() * .5, 0, 1); Image.fromarray((y * 255).astype(np.uint8)).save(O + "/d_%s.jpg" % n, quality=90); Image.open(T + "/%s/nor_gl.jpg" % n).convert("RGB").resize((1024, 1024), Image.LANCZOS).save(O + "/n_%s.jpg" % n, quality=92)
print("kit 1 data:", round(sum(os.path.getsize(O + "/" + f) for f in os.listdir(O)) / 1e6), "MB,", F["nf"], "frames")
