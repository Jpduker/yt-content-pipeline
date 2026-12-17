"""a test picture of the cast. sh bl.sh -P blender/sheet.py -- out.png name[:clip[:frame[:turn[:cell]]]] ... [--close y,size]"""
import bpy, sys, os, math, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import people as PP, light as LT, meshkit as K, sets as S
from mathutils import Vector
import skel
a = sys.argv[sys.argv.index("--") + 1:]; out = os.path.abspath(a[0]); close = None
if "--close" in a: i = a.index("--close"); close = tuple(map(float, a[i + 1].split(","))); a = a[:i]
names = a[1:]; bpy.ops.wm.read_factory_settings(use_empty=True); LT.settings(24); sc = bpy.context.scene; cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam")); sc.collection.objects.link(cam); sc.camera = cam
w = bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True; w.node_tree.nodes["Background"].inputs[0].default_value = S.lin("#cfd6e6"); w.node_tree.nodes["Background"].inputs[1].default_value = .8; S.sun(-60, 45, 3.2, "#fff0d8", angle=3)
b = K.MB("floor"); b.box((0, 0, -.05), (40, 40, .1), K.flat("fl", "#e8b9c6", haze=False)); b.build(); SK = {}
cs = {n: skel for n in names}; x = 0; sp = .95; N = len(names)
for i, q in enumerate(names):
    q = q.split(":") + [""] * 5; n = q[0]; A = PP.Actor(n, cam)
    if n not in SK: SK[n] = skel.Skel.load(n)
    Q, P = SK[n].clip(q[1] or "idle-a", [float(q[2] or 10)]); R, p = SK[n].fk(Q, P); t = math.radians(float(q[3] or 0)); T = np.array([[math.cos(t), 0, math.sin(t)], [0, 1, 0], [-math.sin(t), 0, math.cos(t)]]); R = T @ R[0]; p = p[0] @ T.T + [(i - (N - 1) / 2) * sp, 0, 0]; A.pose(R, p); A.face(int(q[4] or i % 4))
sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = (1800, 1000, 100) if not close else (1200, 1200, 100); cam.data.sensor_width = 36; cam.data.lens = 50; wide = N * sp + .3; y, sz = close or (.95, wide); D = max(sz, 2.3 * 1.8 if not close else sz) * 50 / 36
cam.location = (0, -D, y + D * .08); cam.rotation_mode = "QUATERNION"; cam.rotation_quaternion = (Vector((0, 0, y)) - cam.location).to_track_quat("-Z", "Y"); sc.render.filepath = out; bpy.context.view_layer.update(); bpy.ops.render.render(write_still=True)
