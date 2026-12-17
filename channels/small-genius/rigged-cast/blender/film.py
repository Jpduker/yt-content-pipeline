"""our pipeline (Blender EEVEE): plays film/24 in the painted 3D world.
sh bl.sh -P blender/film.py -- OUTDIR [--keys] [--shots 1,4-6] [--frames a-b] [--pct 100] [--spp 32] [--again]"""
import bpy, sys, os, json, math, time, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import people as PP, light as LT, meshkit as K, sets as S, looks
from mathutils import Vector, Matrix
ROOT = PP.ROOT; lin = S.lin; a = sys.argv[sys.argv.index("--") + 1:]; OUT = os.path.abspath(a[0]); opt = lambda n, d=None: a[a.index(n) + 1] if n in a else d; os.makedirs(OUT, exist_ok=True)
PCT = int(opt("--pct", 100)); SPP = int(opt("--spp", 32)); F = json.load(open(ROOT + "/film/24/film.json")); WJ = json.load(open(ROOT + "/world/world.json")); WZ = np.load(ROOT + "/world/world.npz"); MAT = WJ["mats"]
bpy.ops.wm.read_factory_settings(use_empty=True); LT.settings(SPP); sc = bpy.context.scene; sc.render.resolution_percentage = PCT; cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam")); sc.collection.objects.link(cam); sc.camera = cam; cam.data.sensor_fit = "VERTICAL"; cam.data.clip_start = .04; cam.data.clip_end = 600; cam.rotation_mode = "QUATERNION"
B3 = np.array([[1, 0, 0], [0, 0, -1], [0, 1, 0]], float)      # story space (Y up) -> Blender


# ---------------------------------------------------------------- materials
WARM = {"cpink": "#ff8fb0", "cpinkd": "#ec7ca2"}      # the sky light is cool: a warmer paint keeps the walls pink and not mauve
def mat(k):
    if k.startswith("tex:"): return K.img_mat(k, ROOT + "/world/%s.png" % k[4:], rough=.65, emit=.9 if k == "tex:led" else 0, haze=False)
    if k.startswith("glow:"): return K.img_mat(k, ROOT + "/world/%s.png" % k[5:], rough=.3, emit=1.3, haze=False)
    c, kind, r = MAT[k][:3]
    if k in WARM: c = WARM[k]
    if kind == "plaster" and k.startswith("cp"): return K.tint_mat(k, "white_plaster_rough_01", 1.7, .55, r, .45, fixed=c, mottle=.05, spec=.2)
    if kind == "plaster": return K.tint_mat(k, "white_plaster_rough_01", 1.7, .9, r, .75, fixed=c, mottle=.13, spec=.2)
    if kind == "concrete": return K.tint_mat(k, "concrete_wall_006", 2.2, .6, r, .5, fixed=c, mottle=.14)
    if kind == "floor": return K.tint_mat(k, "concrete_pavement", 2.4, .55, .42, .35, fixed=c, mottle=.2, spec=.5)
    if kind == "brick": return K.tint_mat(k, "red_brick", 2.4, .8, r, .8, fixed=c, mottle=.16)
    if kind == "asphalt": return K.tint_mat(k, "asphalt_02", 3.0, .7, r, .6, fixed=c, mottle=.16)
    if kind == "wood": return K.tint_mat(k, "weathered_planks", 1.2, .7, r, .5, fixed=c, mottle=.12)
    if kind in ("grass", "leaf"): return K.tint_mat(k, "park_dirt", 1.4 if kind == "leaf" else 4.5, .9, 1, .9, fixed=c, mottle=.3, spec=.05)
    if kind == "gloss": return K.flat(k, c, r, coat=.8, haze=False)
    if kind == "steel": return K.flat(k, c, r, metal=.85, haze=False)
    if kind == "glass": return K.flat(k, c, r, spec=.9, coat=.6, haze=False)
    if kind == "light": return K.flat(k, c, 1, emit=MAT[k][3], haze=False)
    return K.flat(k, c, r, spec=.35, haze=False)
NOINK = {"stripw", "gfillw", "gfillp", "swirl", "stream", "led", "dust", "whand", "ceil", "pw"}; ME = {}; POOL = {}
def mesh(g):
    if g in ME: return ME[g]
    V, N, U, Fc, I = [], [], [], [], []; o = 0; me = bpy.data.meshes.new(g)
    for i, m in enumerate(WJ["groups"][g]):
        k = "%s|%d|" % (g, i); v = WZ[k + "v"]; f = WZ[k + "f"]; V.append(v); N.append(WZ[k + "n"]); U.append(WZ[k + "u"]); Fc.append(f + o); I += [i] * len(f); o += len(v); me.materials.append(mat(m))
    V, N, U, Fc = map(np.concatenate, (V, N, U, Fc)); me.from_pydata((V @ B3.T).tolist(), [], Fc.tolist()); me.polygons.foreach_set("material_index", I); me.polygons.foreach_set("use_smooth", np.ones(len(Fc), bool)); uv = me.uv_layers.new(name="UVMap"); uv.data.foreach_set("uv", U[Fc.ravel()].astype(np.float32).ravel()); me.normals_split_custom_set_from_vertices((N @ B3.T).tolist()); me.update(); ME[g] = me; return me
def inst(g, n):
    L = POOL.setdefault(g, [])
    while len(L) <= n:
        if not L:
            o = bpy.data.objects.new(g, mesh(g)); sc.collection.objects.link(o); L.append([o] + ([K.ink_live(o, cam, .85)] if g.rstrip("0123456789") not in NOINK else []))
        else:
            o = bpy.data.objects.new(g, mesh(g)); sc.collection.objects.link(o); q = [o]
            if len(L[0]) > 1: h = bpy.data.objects.new(g + "_ink", L[0][1].data); sc.collection.objects.link(h); h.parent = o; md = h.modifiers.new("ink", "NODES"); md.node_group = K._ink_tree(cam, .85); [setattr(h, "visible_" + x, False) for x in ("shadow", "diffuse", "glossy", "transmission")]; q.append(h)
            L.append(q)
    return L[n]
def show(q, v):
    for o in q:
        if o.hide_render == v: o.hide_render = not v


# ---------------------------------------------------------------- light
K._col_group("HazeCol", lin("#b9d4ea")); LG = LT.Lights({"lamps": []}, n_pts=0); LAMPS = {}
def area(tag, p, to, size, e, col, shadow=True, spread=170):
    d = bpy.data.lights.new(tag, "AREA"); d.shape = "RECTANGLE"; d.size, d.size_y = size; d.energy = e; d.color = lin(col)[:3]; d.use_shadow = shadow; d.spread = math.radians(spread); o = bpy.data.objects.new(tag, d); sc.collection.objects.link(o); a_, b_ = Vector(B3 @ np.array(p, float)), Vector(B3 @ np.array(to, float)); o.location = a_; o.rotation_mode = "QUATERNION"; o.rotation_quaternion = (b_ - a_).to_track_quat("-Z", "Y"); LAMPS.setdefault(tag.split(".")[0], []).append(o)
def point(tag, p, e, col, r=.12, shadow=True): d = bpy.data.lights.new(tag, "POINT"); d.energy = e; d.color = lin(col)[:3]; d.shadow_soft_size = r; d.use_shadow = shadow; o = bpy.data.objects.new(tag, d); sc.collection.objects.link(o); o.location = B3 @ np.array(p, float); LAMPS.setdefault(tag.split(".")[0], []).append(o)
area("block.key", (-3.6, 4.6, 6.0), (.3, 1.0, .6), (1.6, 1.6), 400, "#ffe9c8"); area("block.rim", (3.8, 4.2, .6), (0, 1.2, 2.2), (1.2, 2.4), 150, "#a9cdf5"); area("block.fill", (2.5, 2.2, 7.5), (0, 1.2, .5), (4, 3), 110, "#ffe4da", False); point("block.lamp", (0, 4.7, 2.9), 70, "#ffd48a"); area("block.cell", (0, 2.7, -1.2), (0, 0, -1.8), (1.8, 1.6), 95, "#ffe6ee"); point("block.pink", (0, 1.4, -1.3), 14, "#ff8fb8", .6, False)
area("cell.key", (-1.15, 2.65, .9), (.35, .95, -2.1), (1.1, 1.1), 190, "#fff0dc"); area("cell.top", (0, 2.78, -1.6), (0, 0, -1.6), (1.6, 1.8), 80, "#ffeef0"); area("cell.fill", (1.6, 1.6, 2.4), (0, 1.2, -1.8), (2.4, 2.4), 105, "#fff0ee", False); area("cell.win", (.55, 2.2, -3.25), (-.2, .7, -1.0), (.9, .5), 26, "#bfe0ff"); area("cell.hall", (-3.6, 4.6, 6.0), (.3, 1.0, .6), (1.6, 1.6), 140, "#ffe9c8")
area("shop.key", (-1.9, 3.0, 2.4), (.1, 1.1, -.6), (1.1, 1.1), 170, "#ffe6c0"); point("shop.lamp", (0, 2.10, .1), 34, "#ffcf85", .10); area("shop.rim", (2.2, 2.6, -1.4), (0, 1.3, -.7), (.8, 1.2), 46, "#a8d4ff"); area("shop.fill", (2.0, 1.6, 3.2), (0, 1.2, -1), (2.4, 2), 36, "#ffe2d2", False)
point("office.desk", (-.55, 1.12, -.17), 11, "#ffc069", .05); area("office.tv", (.50, 1.05, .04), (-.25, 1.0, .75), (.4, .3), 9, "#ff9fc0", True); area("office.moon", (1.1, 1.95, -1.5), (.0, .8, .4), (1.1, .9), 32, "#7d9cff"); area("office.fill", (-.6, 2.6, 2.8), (0, 1.0, -.5), (2.2, 1.6), 24, "#8f9be0", False); area("office.key", (-1.5, 2.2, 1.5), (0, 1.1, -.5), (.6, .6), 34, "#ffc98a")
area("nightcell.moon", (.55, 2.35, -3.22), (-.45, .4, -1.0), (.9, .55), 80, "#93b4ff"); area("nightcell.hall", (-2.6, 4.3, 4.6), (.2, 1.0, -.4), (1.0, 1.0), 150, "#ffc079"); area("nightcell.top", (0, 2.78, -1.6), (0, 0, -1.7), (1.2, 1.6), 60, "#ffa0bc"); area("nightcell.fill", (1.5, 1.8, 4.5), (0, 1.1, -1), (2.5, 2.5), 28, "#8a96e8", False); area("nightcell.rim", (3.4, 3.4, .8), (.3, 1.2, 1.4), (1, 1.6), 60, "#7fa0ff")
def light(p):
    w = sc.world.node_tree.nodes; night = p in ("office", "nightcell")
    for k, L in LAMPS.items(): [setattr(o, "hide_render", k != p) for o in L]
    LG.set(1.0 if night else 0.0, 0, -62, 44); K.set_val("FogK", 0); K.set_val("SkyMix", 0)
    if p == "yard": LG.look(looks.unpack(looks.scene("bright")))
    else: LG.sun.data.energy = 0; LG.fill.data.energy = 0; w["Ambient"].inputs[1].default_value = .30 if night else .42
    LG.sun.hide_render = LG.fill.hide_render = p != "yard"
    sc.view_settings.exposure = {"yard": -.1, "office": 1.0, "nightcell": .65, "cell": .62, "block": .55, "shop": .4}.get(p, 0)


# ---------------------------------------------------------------- play
def want():
    k = opt("--shots"); R = set()
    for x in (k or "1-%d" % len(F["shots"])).split(","): q = [int(v) for v in x.split("-")]; R |= set(range(q[0] - 1, q[-1]))
    fr = opt("--frames"); lo, hi = [int(v) for v in fr.split("-")] if fr else (0, 10 ** 9); L = []
    for s in F["shots"]:
        if s["i"] in R: L += [(s["i"], f) for f in ([s["key"]] if "--keys" in a else range(s["f0"], s["f1"])) if lo <= f <= hi]
    return [(i, f) for i, f in L if "--again" in a or not (os.path.exists(OUT + "/f%04d.png" % f) and os.path.getsize(OUT + "/f%04d.png" % f) > 20000)]
AC = {}; cur = -1; Z = None; T0 = time.time(); JOB = want(); mled = K.img_mat("tex:led", ROOT + "/world/led.png", rough=.65, emit=.9, haze=False); ltx = [n for n in mled.node_tree.nodes if n.type == "TEX_IMAGE"][0]; lmp = mled.node_tree.nodes.new("ShaderNodeMapping"); ltc = mled.node_tree.nodes.new("ShaderNodeTexCoord"); mled.node_tree.links.new(ltc.outputs["UV"], lmp.inputs[0]); mled.node_tree.links.new(lmp.outputs[0], ltx.inputs[0]); lmp.inputs["Scale"].default_value = (.25, .125, 1)
for n, (i, f) in enumerate(JOB):
    s = F["shots"][i]; j = f - s["f0"]
    if i != cur:
        cur = i; Z = dict(np.load(ROOT + "/film/24/%02d.npz" % i)); light(s["light"])
        for q in POOL.values(): [show(x, False) for x in q]
        for x in AC.values(): x.show(False)
        for g in s["sets"]: show(inst(g, 0), True)
        cnt = {}; PO = []
        for g in s["props"]: PO.append(inst(g, cnt.get(g, 0))); cnt[g] = cnt.get(g, 0) + 1
        for w in s["actors"]:
            if w not in AC: AC[w] = PP.Actor(w, cam, emit=.07)
            AC[w].show(True)
    for k, w in enumerate(s["actors"]): AC[w].pose(Z["R%d" % k][j].astype(float), Z["p%d" % k][j].astype(float)); AC[w].face(int(Z["c%d" % k][j]))
    for k, q in enumerate(PO):
        m = Z["M"][k, j].astype(float); A_ = B3 @ m[:9].reshape(3, 3) @ B3.T; M4 = Matrix.Identity(4); t = B3 @ m[9:12]
        for r in range(3):
            for c in range(3): M4[r][c] = A_[r, c]
            M4[r][3] = t[r]
        q[0].matrix_world = M4; show(q, m[12] > .5)
    if "led" in Z: c = int(Z["led"][j]); lmp.inputs["Location"].default_value = ((c % 4) / 4, 1 - (c // 4 + 1) / 8, 0)
    c = Z["C"][j].astype(float); e, l = Vector(B3 @ c[:3]), Vector(B3 @ c[3:6]); cam.location = e; cam.rotation_quaternion = (l - e).to_track_quat("-Z", "Y"); cam.data.angle_y = math.radians(c[6])
    sc.render.filepath = OUT + "/f%04d.png" % f; bpy.context.view_layer.update(); bpy.ops.render.render(write_still=True)
    if n % 24 == 0 or n == len(JOB) - 1: print("FRAME %d of %d, shot %d, %.1f s each" % (n + 1, len(JOB), i + 1, (time.time() - T0) / (n + 1)), flush=True)
