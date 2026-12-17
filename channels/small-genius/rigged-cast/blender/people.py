"""skinned people in Blender: cast/<name>.npz + bone matrices -> mesh points every frame. Story space is Y up; Blender is Z up."""
import bpy, os, sys, math, numpy as np
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
KIT = os.path.join(os.path.dirname(ROOT), "pipeline-compare", "ours", "storykit"); KIT = KIT if os.path.exists(KIT) else os.path.join(os.path.dirname(os.path.dirname(ROOT)), "storykit")
for p in (os.path.join(KIT, "engine"), ROOT):
    if p not in sys.path: sys.path.insert(0, p)
import sets as S, meshkit as K
lin = S.lin
def conv(v): return np.stack([v[..., 0], -v[..., 2], v[..., 1]], -1)


def toon_mat(name, png, rim=.22, emit=.0, rough=.75, nearest=False):
    """the painted cloth under the real light of the set, lifted a little so ink and colour stay readable, with a soft rim"""
    m, nt, N, L, b = K._new(name); t = N.new("ShaderNodeTexImage"); t.image = bpy.data.images.load(png, check_existing=True); t.image.colorspace_settings.name = "sRGB"; L(t.outputs["Color"], b.inputs["Base Color"]); b.inputs["Roughness"].default_value = rough; b.inputs["Specular IOR Level"].default_value = .18
    if t.image: t.interpolation = "Linear"
    L(t.outputs["Color"], b.inputs["Emission Color"]); b.inputs["Emission Strength"].default_value = emit; b.inputs["Sheen Weight"].default_value = rim; b.inputs["Sheen Roughness"].default_value = .4; return m


def ink_mat(col="#1c1420"):
    m = bpy.data.materials.get("ink_people")
    if m: return m
    m = bpy.data.materials.new("ink_people"); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); L = nt.links.new; o = nt.nodes.new("ShaderNodeOutputMaterial"); e = nt.nodes.new("ShaderNodeEmission"); e.inputs["Color"].default_value = lin(col); g = nt.nodes.new("ShaderNodeNewGeometry"); tr = nt.nodes.new("ShaderNodeBsdfTransparent"); mx = nt.nodes.new("ShaderNodeMixShader")
    L(g.outputs["Backfacing"], mx.inputs[0]); L(e.outputs[0], mx.inputs[1]); L(tr.outputs[0], mx.inputs[2]); L(mx.outputs[0], o.inputs[0]); m.use_backface_culling = True; return m


class Actor:
    def __init__(s, name, cam, width=1.0, emit=.10):
        d = np.load(os.path.join(ROOT, "cast", name + ".npz")); s.name = name; s.V = d["V"]; s.wi = d["wi"]; s.ww = d["ww"]; s.F = d["F"]; s.R0 = d["R0"]; s.p0 = d["p0"]; s.weld = d["weld"]; s.M = d["M"]; n = len(s.V)
        me = bpy.data.meshes.new(name); me.from_pydata(conv(s.V).tolist(), [], s.F.tolist()); s.mb = toon_mat(name + "_body", os.path.join(ROOT, "cast", name + "_body.png"), emit=emit); s.mf = toon_mat(name + "_face", os.path.join(ROOT, "cast", name + "_face.png"), rim=.1, emit=emit * 1.4)
        me.materials.append(s.mb); me.materials.append(s.mf); me.polygons.foreach_set("material_index", s.M.astype(np.int32)); me.polygons.foreach_set("use_smooth", np.ones(len(s.F), bool)); uv = me.uv_layers.new(name="UVMap"); uv.data.foreach_set("uv", d["UV"][s.F.ravel()].astype(np.float32).ravel())
        s.o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(s.o); me.update()
        nt = s.mf.node_tree; tx = next(q for q in nt.nodes if q.type == "TEX_IMAGE"); uvn = nt.nodes.new("ShaderNodeTexCoord"); s.map = nt.nodes.new("ShaderNodeMapping"); s.map.inputs["Scale"].default_value = (1 / 6, 1 / 4, 1); nt.links.new(uvn.outputs["UV"], s.map.inputs["Vector"]); nt.links.new(s.map.outputs[0], tx.inputs["Vector"]); s.cell = None; s.face(0)
        # the pen line: one welded shell, turned inside out
        rep = np.zeros(s.weld.max() + 1, int); rep[s.weld] = np.arange(n); s.rep = rep; f = s.weld[s.F][d["I"] > 0][:, ::-1]; f = f[(f[:, 0] != f[:, 1]) & (f[:, 1] != f[:, 2]) & (f[:, 0] != f[:, 2])]; mi = bpy.data.meshes.new(name + "_ink"); mi.from_pydata(conv(s.V[rep]).tolist(), [], f.tolist()); mi.materials.append(ink_mat()); mi.polygons.foreach_set("use_smooth", np.ones(len(mi.polygons), bool)); s.k = bpy.data.objects.new(name + "_ink", mi); bpy.context.scene.collection.objects.link(s.k)
        for q in ("shadow", "diffuse", "glossy", "transmission"): setattr(s.k, "visible_" + q, False)
        md = s.k.modifiers.new("ink", "NODES"); md.node_group = K._ink_tree(cam, width)
    def face(s, c):
        if c != s.cell: s.cell = c; s.map.inputs["Location"].default_value = ((c % 6) / 6, 1 - (c // 6 + 1) / 4, 0)
    def pose(s, R, p):
        """bone matrices in story space (NB,3,3) (NB,3)"""
        A = R @ np.swapaxes(s.R0, -1, -2); t = p - np.einsum("bij,bj->bi", A, s.p0); M = np.concatenate([A, t[..., None]], -1); W = np.einsum("nk,nkij->nij", s.ww, M[s.wi]); v = np.einsum("nij,nj->ni", W[:, :, :3], s.V) + W[:, :, 3]; c = conv(v).astype(np.float32)
        s.o.data.vertices.foreach_set("co", c.ravel()); s.o.data.update(); s.k.data.vertices.foreach_set("co", c[s.rep].ravel()); s.k.data.update(); s.v = v
    def show(s, v): s.o.hide_render = not v; s.k.hide_render = not v
