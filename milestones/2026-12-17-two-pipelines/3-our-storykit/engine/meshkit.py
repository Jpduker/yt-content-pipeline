"""Mesh + material kit for the city (Blender side). One MB = one mesh: verts, faces, per-face material, UV in metres,
per-face colour attribute 'col' (tints one shared brick / stucco / stone material, so a whole street uses few materials).
All materials read ONE shared 'NightVal' node group (0 day .. 1 night) and ONE shared haze colour, so the time of day is two numbers."""
import bpy, math, os, random
from mathutils import Vector
import sets as S
V = lambda *c: Vector(c)
A = S.A
lin = S.lin


# ------------------------------------------------------------------ shared scene values (time of day)
def _val_group(name, v):
    g = bpy.data.node_groups.get(name)
    if g: return g
    g = bpy.data.node_groups.new(name, "ShaderNodeTree")
    g.interface.new_socket("Value", in_out="OUTPUT", socket_type="NodeSocketFloat")
    n = g.nodes.new("ShaderNodeValue"); n.name = "V"; n.outputs[0].default_value = v
    o = g.nodes.new("NodeGroupOutput"); g.links.new(n.outputs[0], o.inputs[0]); return g


def _col_group(name, c):
    g = bpy.data.node_groups.get(name)
    if g: return g
    g = bpy.data.node_groups.new(name, "ShaderNodeTree")
    g.interface.new_socket("Color", in_out="OUTPUT", socket_type="NodeSocketColor")
    n = g.nodes.new("ShaderNodeRGB"); n.name = "V"; n.outputs[0].default_value = c
    o = g.nodes.new("NodeGroupOutput"); g.links.new(n.outputs[0], o.inputs[0]); return g


def night_node(nt):
    n = nt.nodes.new("ShaderNodeGroup"); n.node_tree = _val_group("NightVal", 0.0); return n.outputs[0]


def haze_node(nt):
    n = nt.nodes.new("ShaderNodeGroup"); n.node_tree = _col_group("HazeCol", lin("#b9d4ea")); return n.outputs[0]


def set_night(v):
    if abs(_val_group("NightVal", 0.0).nodes["V"].outputs[0].default_value - v) > 1e-5: _val_group("NightVal", 0.0).nodes["V"].outputs[0].default_value = v
def set_haze(c): _col_group("HazeCol", c).nodes["V"].outputs[0].default_value = tuple(c)[:3] + (1.0,)


HAZE = (70.0, 620.0, 0.72)
def set_val(name, v): _val_group(name, 0.0).nodes["V"].outputs[0].default_value = v
def set_col(name, c): _col_group(name, (0, 0, 0, 1)).nodes["V"].outputs[0].default_value = tuple(c)[:3] + (1.0,)
def haze_factor(nt, d=HAZE):
    """how much of the air's colour lies over a point: distance haze + the story's fog (FogK per metre). An object can melt ('gone' 0..1)
    or shine through ('clear' 0..1) with a custom property"""
    N = nt.nodes; L = nt.links.new; cd = N.new("ShaderNodeCameraData"); hf = N.new("ShaderNodeMapRange"); hf.interpolation_type = "SMOOTHSTEP"
    hf.inputs["From Min"].default_value = d[0]; hf.inputs["From Max"].default_value = d[1]; hf.inputs["To Min"].default_value = 0.0; hf.inputs["To Max"].default_value = d[2]
    L(cd.outputs["View Distance"], hf.inputs["Value"])
    def prop(n): a = N.new("ShaderNodeAttribute"); a.attribute_type = "OBJECT"; a.attribute_name = n; return a.outputs["Fac"]
    fk = N.new("ShaderNodeGroup"); fk.node_tree = _val_group("FogK", 0.0); far = _math(nt, "MAXIMUM", _math(nt, "SUBTRACT", cd.outputs["View Distance"], 5.0), 0.0)
    ex = _math(nt, "EXPONENT", _math(nt, "MULTIPLY", _math(nt, "MULTIPLY", far, fk.outputs[0]), -1.0)); ex = _math(nt, "ADD", ex, _math(nt, "MULTIPLY", _math(nt, "SUBTRACT", 1.0, ex), prop("clear")))
    left = _math(nt, "MULTIPLY", _math(nt, "MULTIPLY", _math(nt, "SUBTRACT", 1.0, hf.outputs["Result"]), ex), _math(nt, "SUBTRACT", 1.0, prop("gone"))); return _math(nt, "SUBTRACT", 1.0, left)
def add_haze(m, d=HAZE):
    nt = m.node_tree; N = nt.nodes; L = nt.links.new
    out = next(n for n in N if n.type == "OUTPUT_MATERIAL"); src = out.inputs["Surface"].links[0].from_socket
    em = N.new("ShaderNodeEmission"); L(haze_node(nt), em.inputs["Color"])
    mx = N.new("ShaderNodeMixShader"); L(haze_factor(nt, d), mx.inputs[0]); L(src, mx.inputs[1]); L(em.outputs[0], mx.inputs[2]); L(mx.outputs[0], out.inputs["Surface"])
    return m
def haze_card(m):
    """the same air over a see-through painted card (its transparent part stays clear)"""
    nt = m.node_tree; N = nt.nodes; L = nt.links.new; out = next(n for n in N if n.type == "OUTPUT_MATERIAL"); mx = out.inputs["Surface"].links[0].from_node; src = mx.inputs[2].links[0].from_socket
    em = N.new("ShaderNodeEmission"); L(haze_node(nt), em.inputs["Color"]); m2 = N.new("ShaderNodeMixShader"); L(haze_factor(nt), m2.inputs[0]); L(src, m2.inputs[1]); L(em.outputs[0], m2.inputs[2]); L(m2.outputs[0], mx.inputs[2])


# ------------------------------------------------------------------ materials
_M = {}
def _new(name):
    m = bpy.data.materials.new(name)
    if m.node_tree is None: m.use_nodes = True
    return m, m.node_tree, m.node_tree.nodes, m.node_tree.links.new, m.node_tree.nodes["Principled BSDF"]


def _math(nt, op, a, b=None, clamp=False):
    n = nt.nodes.new("ShaderNodeMath"); n.operation = op; n.use_clamp = clamp
    for i, x in enumerate((a, b)):
        if x is None: continue
        if hasattr(x, "links") or hasattr(x, "is_linked"): nt.links.new(x, n.inputs[i])
        else: n.inputs[i].default_value = x
    return n.outputs[0]


def _mean(im):
    import numpy as np
    px = np.empty(im.size[0] * im.size[1] * 4, np.float32); im.pixels.foreach_get(px); p = px.reshape(-1, 4)[::37, :3]
    return float((p @ np.array([0.2126, 0.7152, 0.0722], np.float32)).mean())


def tint_mat(name, tex, size=2.0, contrast=0.7, rough=0.85, nrm=0.6, haze=True, fixed=None, mottle=0.18, spec=0.25, world=False):
    """real CC0 texture, its light and dark kept, its hue replaced by the face colour 'col' (or one fixed colour)"""
    if name in _M: return _M[name]
    m, nt, N, L, b = _new(name)
    if world:
        g = N.new("ShaderNodeNewGeometry"); co = g.outputs["Position"]
    else:
        tc = N.new("ShaderNodeTexCoord"); co = tc.outputs["UV"]
    mp = N.new("ShaderNodeMapping"); mp.inputs["Scale"].default_value = (1 / size,) * 3; L(co, mp.inputs["Vector"])
    d = os.path.join(A, tex); im = bpy.data.images.load(os.path.join(d, "Diffuse.jpg"), check_existing=True); mean = _mean(im)
    t = N.new("ShaderNodeTexImage"); t.image = im; L(mp.outputs[0], t.inputs[0])
    bw = N.new("ShaderNodeRGBToBW"); L(t.outputs["Color"], bw.inputs[0])
    r = _math(nt, "DIVIDE", bw.outputs[0], mean); r = _math(nt, "ADD", _math(nt, "MULTIPLY", r, contrast), 1 - contrast)
    if mottle:   # large soft stains: no wall is one flat colour
        g2 = N.new("ShaderNodeNewGeometry"); nz = N.new("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = 0.35; nz.inputs["Detail"].default_value = 4.0; L(g2.outputs["Position"], nz.inputs["Vector"])
        r = _math(nt, "MULTIPLY", r, _math(nt, "ADD", _math(nt, "MULTIPLY", nz.outputs[0], mottle * 2), 1 - mottle))
    if fixed: base = N.new("ShaderNodeRGB"); base.outputs[0].default_value = lin(fixed); bo = base.outputs[0]
    else: at = N.new("ShaderNodeAttribute"); at.attribute_name = "col"; bo = at.outputs["Color"]
    sc = N.new("ShaderNodeVectorMath"); sc.operation = "SCALE"; L(bo, sc.inputs[0]); L(r, sc.inputs["Scale"]); L(sc.outputs[0], b.inputs["Base Color"])
    b.inputs["Roughness"].default_value = rough; b.inputs["Specular IOR Level"].default_value = spec
    np_ = os.path.join(d, "nor_gl.jpg")
    if nrm and os.path.exists(np_):
        tn = N.new("ShaderNodeTexImage"); tn.image = bpy.data.images.load(np_, check_existing=True); tn.image.colorspace_settings.name = "Non-Color"; L(mp.outputs[0], tn.inputs[0])
        nm = N.new("ShaderNodeNormalMap"); nm.inputs["Strength"].default_value = nrm; L(tn.outputs["Color"], nm.inputs["Color"]); L(nm.outputs[0], b.inputs["Normal"])
    if haze: add_haze(m)
    _M[name] = m; return m


def flat(name, col=None, rough=0.6, metal=0.0, coat=0.0, emit=0.0, night_emit=0.0, haze=True, spec=0.4, day_emit=None):
    """plain colour (col=None reads the face colour). night_emit: glows that strong at night only"""
    if name in _M: return _M[name]
    m, nt, N, L, b = _new(name)
    if col is None:
        at = N.new("ShaderNodeAttribute"); at.attribute_name = "col"; src = at.outputs["Color"]; L(src, b.inputs["Base Color"])
    else:
        rgb = N.new("ShaderNodeRGB"); rgb.outputs[0].default_value = lin(col); src = rgb.outputs[0]; L(src, b.inputs["Base Color"])
    b.inputs["Roughness"].default_value = rough; b.inputs["Metallic"].default_value = metal; b.inputs["Coat Weight"].default_value = coat; b.inputs["Coat Roughness"].default_value = 0.08
    b.inputs["Specular IOR Level"].default_value = spec
    if emit or night_emit:
        L(src, b.inputs["Emission Color"]); e = _math(nt, "ADD", _math(nt, "MULTIPLY", night_node(nt), night_emit), emit); L(e, b.inputs["Emission Strength"])
    if haze: add_haze(m)
    _M[name] = m; return m


def glass_mat(name="glass", haze=True):
    """painted window glass: sky gradient with two diagonal streaks, blinds/curtain tone per window, warm glow at night when lit.
    face colour: r = lit random, g = tone random, b = blind length"""
    if name in _M: return _M[name]
    m, nt, N, L, b = _new(name)
    tc = N.new("ShaderNodeTexCoord"); sx = N.new("ShaderNodeSeparateXYZ"); L(tc.outputs["UV"], sx.inputs[0]); u, v = sx.outputs[0], sx.outputs[1]
    at = N.new("ShaderNodeAttribute"); at.attribute_name = "col"; sc = N.new("ShaderNodeSeparateColor"); L(at.outputs["Color"], sc.inputs[0])
    cr = N.new("ShaderNodeValToRGB"); L(v, cr.inputs[0]); e = cr.color_ramp.elements
    e[0].position = 0.0; e[0].color = lin("#1f3550"); e[1].position = 1.0; e[1].color = lin("#86b3d2"); k = e.new(0.55); k.color = lin("#3f6688")
    d = _math(nt, "FRACT", _math(nt, "ADD", _math(nt, "ADD", _math(nt, "MULTIPLY", u, 0.6), _math(nt, "MULTIPLY", v, -0.8)), _math(nt, "MULTIPLY", sc.outputs[1], 1.0)))
    st = _math(nt, "LESS_THAN", _math(nt, "ABSOLUTE", _math(nt, "SUBTRACT", d, 0.5)), 0.075)
    mx = N.new("ShaderNodeMix"); mx.data_type = "RGBA"; L(_math(nt, "MULTIPLY", st, 0.45), mx.inputs[0]); L(cr.outputs[0], mx.inputs[6]); mx.inputs[7].default_value = lin("#d8ecf6")
    bl = _math(nt, "GREATER_THAN", v, _math(nt, "SUBTRACT", 1.0, sc.outputs[2]))     # blinds pulled down by b
    slat = _math(nt, "ADD", 0.82, _math(nt, "MULTIPLY", _math(nt, "GREATER_THAN", _math(nt, "FRACT", _math(nt, "MULTIPLY", v, 14.0)), 0.3), 0.18))
    bc = N.new("ShaderNodeVectorMath"); bc.operation = "SCALE"; bc.inputs[0].default_value = lin("#e9dfc6")[:3]; L(slat, bc.inputs["Scale"])
    m2 = N.new("ShaderNodeMix"); m2.data_type = "RGBA"; L(_math(nt, "MULTIPLY", bl, 0.85), m2.inputs[0]); L(mx.outputs[2], m2.inputs[6]); L(bc.outputs[0], m2.inputs[7])
    L(m2.outputs[2], b.inputs["Base Color"]); b.inputs["Roughness"].default_value = 0.12; b.inputs["Specular IOR Level"].default_value = 0.6
    lit = _math(nt, "LESS_THAN", sc.outputs[0], 0.5)
    glow = N.new("ShaderNodeMix"); glow.data_type = "RGBA"; L(_math(nt, "MULTIPLY", bl, 0.6), glow.inputs[0]); glow.inputs[6].default_value = lin("#ffb652"); glow.inputs[7].default_value = lin("#ffdc9a")
    L(glow.outputs[2], b.inputs["Emission Color"])
    L(_math(nt, "MULTIPLY", _math(nt, "MULTIPLY", night_node(nt), lit), 2.6), b.inputs["Emission Strength"])
    if haze: add_haze(m)
    _M[name] = m; return m


def img_mat(name, png, rough=0.6, emit=0.0, night_emit=0.0, alpha=False, coat=0.0, haze=True):
    if name in _M: return _M[name]
    m, nt, N, L, b = _new(name)
    t = N.new("ShaderNodeTexImage"); t.image = bpy.data.images.load(png, check_existing=True); L(t.outputs["Color"], b.inputs["Base Color"])
    b.inputs["Roughness"].default_value = rough; b.inputs["Coat Weight"].default_value = coat
    if alpha: L(t.outputs["Alpha"], b.inputs["Alpha"])
    if emit or night_emit:
        L(t.outputs["Color"], b.inputs["Emission Color"]); L(_math(nt, "ADD", _math(nt, "MULTIPLY", night_node(nt), night_emit), emit), b.inputs["Emission Strength"])
    if haze: add_haze(m)
    _M[name] = m; return m


def clear_glass(name="car_glass", a=0.16):
    if name in _M: return _M[name]
    m, nt, N, L, b = _new(name)
    out = next(n for n in N if n.type == "OUTPUT_MATERIAL")
    tr = N.new("ShaderNodeBsdfTransparent"); gl = N.new("ShaderNodeBsdfGlossy"); gl.inputs["Roughness"].default_value = 0.05; gl.inputs["Color"].default_value = lin("#e4f4ff")
    tc = N.new("ShaderNodeTexCoord"); sx = N.new("ShaderNodeSeparateXYZ"); L(tc.outputs["UV"], sx.inputs[0])
    d = _math(nt, "ADD", _math(nt, "MULTIPLY", sx.outputs[0], 0.9), _math(nt, "MULTIPLY", sx.outputs[1], -0.6))
    st = _math(nt, "ADD", _math(nt, "LESS_THAN", _math(nt, "ABSOLUTE", _math(nt, "SUBTRACT", d, 0.02)), 0.05), _math(nt, "LESS_THAN", _math(nt, "ABSOLUTE", _math(nt, "SUBTRACT", d, 0.13)), 0.018))
    em = N.new("ShaderNodeEmission"); em.inputs["Color"].default_value = lin("#dff0fa"); L(_math(nt, "SUBTRACT", 0.9, _math(nt, "MULTIPLY", night_node(nt), 0.8)), em.inputs["Strength"])
    m1 = N.new("ShaderNodeMixShader"); m1.inputs[0].default_value = a * 0.4; L(tr.outputs[0], m1.inputs[1]); L(gl.outputs[0], m1.inputs[2])
    m2 = N.new("ShaderNodeMixShader"); L(_math(nt, "MULTIPLY", st, 0.22), m2.inputs[0]); L(m1.outputs[0], m2.inputs[1]); L(em.outputs[0], m2.inputs[2]); L(m2.outputs[0], out.inputs["Surface"])
    try: m.surface_render_method = "BLENDED"
    except Exception: pass
    _M[name] = m; return m


# ------------------------------------------------------------------ the mesh builder
class MB:
    def __init__(self, name):
        self.name = name; self.v = []; self.f = []; self.mi = []; self.uv = []; self.col = []; self.mats = []; self.sm = []
    def mat(self, m):
        if m not in self.mats: self.mats.append(m)
        return self.mats.index(m)
    def face(self, pts, m, uv=None, col=(1, 1, 1), smooth=False):
        i = len(self.v); self.v += [tuple(p) for p in pts]; n = len(pts); self.f.append(tuple(range(i, i + n))); self.mi.append(self.mat(m)); self.sm.append(smooth)
        if uv is None:   # metres along the first edge and up the last
            a = Vector(pts[0]); ux = (Vector(pts[1]) - a); L = ux.length or 1; ux /= L
            n_ = ux.cross(Vector(pts[-1]) - a); n_.normalize() if n_.length > 1e-9 else None; vy = n_.cross(ux)
            uv = [((Vector(p) - a).dot(ux), (Vector(p) - a).dot(vy)) for p in pts]
        self.uv += uv; self.col += [tuple(col)[:3] + (1.0,)] * n
    def grid(self, rows, m, col=(1, 1, 1), smooth=True, closed=False, uvs=None):
        """shared-vertex sheet from rows of points (so smooth shading works)"""
        i0 = len(self.v); nr = len(rows); nc = len(rows[0])
        for r in rows: self.v += [tuple(p) for p in r]
        k = self.mat(m)
        for j in range(nr - 1):
            for i in range(nc - (0 if closed else 1)):
                a = i0 + j * nc + i; b = i0 + j * nc + (i + 1) % nc; self.f.append((a, b, b + nc, a + nc)); self.mi.append(k); self.sm.append(smooth)
                q = ((i / max(1, nc - 1), j / max(1, nr - 1)), ((i + 1) / max(1, nc - 1), j / max(1, nr - 1)), ((i + 1) / max(1, nc - 1), (j + 1) / max(1, nr - 1)), (i / max(1, nc - 1), (j + 1) / max(1, nr - 1)))
                self.uv += list(q); self.col += [tuple(col)[:3] + (1.0,)] * 4
    def box(self, c, s, m, col=(1, 1, 1), rz=0.0, skip="", R=None):
        """axis box, centre c, size s (R: optional 3x3). skip: faces to leave out, e.g. 'b' bottom"""
        hx, hy, hz = s[0] / 2, s[1] / 2, s[2] / 2; ca, sa = math.cos(rz), math.sin(rz); c = Vector(c)
        def P(x, y, z):
            p = Vector((x * hx, y * hy, z * hz))
            if R is not None: return c + R @ p
            return c + Vector((p.x * ca - p.y * sa, p.x * sa + p.y * ca, p.z))
        F = dict(s=((-1, -1, -1), (1, -1, -1), (1, -1, 1), (-1, -1, 1)), n=((1, 1, -1), (-1, 1, -1), (-1, 1, 1), (1, 1, 1)), w=((-1, 1, -1), (-1, -1, -1), (-1, -1, 1), (-1, 1, 1)),
                 e=((1, -1, -1), (1, 1, -1), (1, 1, 1), (1, -1, 1)), t=((-1, -1, 1), (1, -1, 1), (1, 1, 1), (-1, 1, 1)), b=((-1, 1, -1), (1, 1, -1), (1, -1, -1), (-1, -1, -1)))
        for k, q in F.items():
            if k not in skip: self.face([P(*x) for x in q], m, col=col)
    def cyl(self, p0, p1, r0, r1, m, n=16, col=(1, 1, 1), caps=True, smooth=True):
        p0, p1 = Vector(p0), Vector(p1); d = (p1 - p0).normalized(); a = d.orthogonal().normalized(); b = d.cross(a)
        ring = lambda p, r: [p + (a * math.cos(2 * math.pi * i / n) + b * math.sin(2 * math.pi * i / n)) * r for i in range(n)]
        self.grid([ring(p0, r0), ring(p1, r1)], m, col, smooth, closed=True)
        if caps:
            if r0 > 1e-4: self.face(ring(p0, r0)[::-1], m, uv=[(0, 0)] * n, col=col)
            if r1 > 1e-4: self.face(ring(p1, r1), m, uv=[(0, 0)] * n, col=col)
    def lathe(self, c, prof, m, n=20, col=(1, 1, 1), axis="z", smooth=True):
        """prof = [(r, h)...] spun about an axis through c"""
        c = Vector(c); rows = []
        for r, h in prof:
            row = []
            for i in range(n):
                t = 2 * math.pi * i / n; x, y = r * math.cos(t), r * math.sin(t)
                row.append(c + (Vector((x, y, h)) if axis == "z" else Vector((h, x, y)) if axis == "x" else Vector((y, h, x))))
            rows.append(row)
        self.grid(rows, m, col, smooth, closed=True)
    def ball(self, c, r, m, col=(1, 1, 1), n=12, sz=(1, 1, 1)):
        c = Vector(c); rows = []
        for j in range(n // 2 + 1):
            t = math.pi * j / (n // 2) - math.pi / 2
            rows.append([c + Vector((math.cos(t) * math.cos(2 * math.pi * i / n) * sz[0], math.cos(t) * math.sin(2 * math.pi * i / n) * sz[1], math.sin(t) * sz[2])) * r for i in range(n)])
        self.grid(rows, m, col, True, closed=True)
    def build(self, coll=None, parent=None):
        import numpy as np
        me = bpy.data.meshes.new(self.name); me.from_pydata(self.v, [], self.f)
        for m in self.mats: me.materials.append(m)
        me.polygons.foreach_set("material_index", self.mi); me.polygons.foreach_set("use_smooth", self.sm)
        uv = me.uv_layers.new(name="UVMap"); uv.data.foreach_set("uv", np.array(self.uv, np.float32).ravel())
        ca = me.color_attributes.new("col", "FLOAT_COLOR", "CORNER"); ca.data.foreach_set("color", np.array(self.col, np.float32).ravel())
        me.update(); o = bpy.data.objects.new(self.name, me); (coll or bpy.context.scene.collection).objects.link(o)
        if parent: o.parent = parent
        return o


def _ink_tree(cam, width):
    """push the shell out along its normals by a fixed share of the distance to the lens: the same line width near and far, like a pen"""
    nm_ = "ink_live_%.2f" % width; g = bpy.data.node_groups.get(nm_)
    if g: return g
    g = bpy.data.node_groups.new(nm_, "GeometryNodeTree"); g.interface.new_socket("Geometry", in_out="INPUT", socket_type="NodeSocketGeometry"); g.interface.new_socket("Geometry", in_out="OUTPUT", socket_type="NodeSocketGeometry")
    N = g.nodes; L = g.links.new; i = N.new("NodeGroupInput"); o = N.new("NodeGroupOutput"); oi = N.new("GeometryNodeObjectInfo"); oi.transform_space = "RELATIVE"; oi.inputs["Object"].default_value = cam
    ps = N.new("GeometryNodeInputPosition"); ds = N.new("ShaderNodeVectorMath"); ds.operation = "DISTANCE"; L(ps.outputs[0], ds.inputs[0]); L(oi.outputs["Location"], ds.inputs[1])
    k = _math(g, "MINIMUM", _math(g, "MULTIPLY", ds.outputs["Value"], .00165), .030); k = _math(g, "MULTIPLY", k, float(width)); nm = N.new("GeometryNodeInputNormal"); sc = N.new("ShaderNodeVectorMath"); sc.operation = "SCALE"; L(nm.outputs[0], sc.inputs[0]); L(_math(g, "MULTIPLY", k, -1.0), sc.inputs["Scale"])      # the faces are turned inside out, so their normals point inwards
    sp = N.new("GeometryNodeSetPosition"); L(i.outputs["Geometry"], sp.inputs["Geometry"]); L(sc.outputs[0], sp.inputs["Offset"]); L(sp.outputs[0], o.inputs[0]); return g
def ink_live(obj, cam, width=1.0):
    """a drawn outline that keeps its width on screen. One shell per object, faces turned inside out, only its far side shows"""
    import bmesh
    m = bpy.data.materials.get("ink_line")
    if not m:
        m = bpy.data.materials.new("ink_line"); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); o = nt.nodes.new("ShaderNodeOutputMaterial"); e = nt.nodes.new("ShaderNodeEmission"); e.inputs["Color"].default_value = lin("#1a1422"); nt.links.new(e.outputs[0], o.inputs[0]); add_haze(m)
        src = o.inputs[0].links[0].from_socket; g = nt.nodes.new("ShaderNodeNewGeometry"); tr = nt.nodes.new("ShaderNodeBsdfTransparent"); mx = nt.nodes.new("ShaderNodeMixShader"); nt.links.new(g.outputs["Backfacing"], mx.inputs[0]); nt.links.new(src, mx.inputs[1]); nt.links.new(tr.outputs[0], mx.inputs[2]); nt.links.new(mx.outputs[0], o.inputs[0]); m.use_backface_culling = True
    me = obj.data.copy(); bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm, verts=bm.verts[:], dist=0.0008); bm.normal_update(); bm.to_mesh(me); bm.free(); me.materials.clear(); me.materials.append(m); me.polygons.foreach_set("material_index", [0] * len(me.polygons)); me.polygons.foreach_set("use_smooth", [True] * len(me.polygons))
    h = bpy.data.objects.new(obj.name + "_ink", me); bpy.context.scene.collection.objects.link(h); h.parent = obj
    for k in ("shadow", "diffuse", "glossy", "transmission"): setattr(h, "visible_" + k, False)
    md = h.modifiers.new("ink", "NODES"); md.node_group = _ink_tree(cam, width)
    bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.reverse_faces(bm, faces=bm.faces[:]); bm.to_mesh(me); bm.free(); return h


def ink_hull(obj, t, sc=None):
    """the kit's inverted-hull ink outline on a code-built prop (one solidify shell, black, back faces only)"""
    m = bpy.data.materials.get("ink_hull2")
    if not m:
        m = bpy.data.materials.new("ink_hull2"); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear()
        o = nt.nodes.new("ShaderNodeOutputMaterial"); mx = nt.nodes.new("ShaderNodeMixShader"); g = nt.nodes.new("ShaderNodeNewGeometry")
        e = nt.nodes.new("ShaderNodeEmission"); e.inputs["Color"].default_value = lin("#141018"); tr = nt.nodes.new("ShaderNodeBsdfTransparent")
        nt.links.new(g.outputs["Backfacing"], mx.inputs[0]); nt.links.new(e.outputs[0], mx.inputs[1]); nt.links.new(tr.outputs[0], mx.inputs[2]); nt.links.new(mx.outputs[0], o.inputs[0])
    import bmesh
    me = obj.data.copy(); bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm, verts=bm.verts[:], dist=0.0005); bm.normal_update()
    for v in bm.verts: v.co += v.normal * t
    bmesh.ops.reverse_faces(bm, faces=bm.faces[:]); bm.to_mesh(me); bm.free(); me.materials.clear(); me.materials.append(m)
    me.polygons.foreach_set("material_index", [0] * len(me.polygons))
    h = bpy.data.objects.new(obj.name + "_ink", me); bpy.context.scene.collection.objects.link(h); h.parent = obj; h.visible_shadow = False
    return h
