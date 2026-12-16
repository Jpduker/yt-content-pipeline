"""Time of day: ONE sun lamp that is the sun by day and the moon by night, the sky mix, street lamps, haze colour, exposure."""
import bpy, math
from mathutils import Vector, Matrix
import sets as S, meshkit as K, city as T
lin = S.lin
mixc = lambda a, b, t: tuple(x + (y - x) * t for x, y in zip(a, b))
def settings(spp=32):
    S.render_settings(8); sc = bpy.context.scene; sc.render.engine = "BLENDER_EEVEE"; e = sc.eevee; e.taa_render_samples = spp; e.use_shadows = True; e.use_raytracing = True
    for k, v in (("ray_tracing_method", "SCREEN"), ("shadow_ray_count", 2), ("shadow_step_count", 6), ("use_fast_gi", True), ("shadow_pool_size", "1024"), ("light_threshold", .02), ("use_shadow_jitter_viewport", False)):
        try: setattr(e, k, v)
        except Exception as x: print("eevee", k, x)
    try: e.ray_tracing_options.resolution_scale = "2"
    except Exception: pass
    sc.render.resolution_x, sc.render.resolution_y = 1080, 1920; sc.view_settings.look = "AgX - Medium High Contrast"; sc.render.image_settings.color_depth = "8"
class Lights:
    def __init__(self, R, n_pts=8):
        self.R = R; T.sky_world(); self.sun = S.sun(-128, 42, 8.0, "#fff1dc", angle=1.2, name="sun"); self.fill = S.sun(52, 24, 1.0, "#ffd8b8", angle=60, name="bounce_fill"); self.fill.data.use_shadow = False; self.key = S.empty("fire_key", (0, 0, 0)); self.night = 0; self.pts = []
        for i in range(n_pts):
            ld = bpy.data.lights.new("lamp%d" % i, "SPOT"); ld.color = lin("#ffc070")[:3]; ld.energy = 0; ld.spot_size = math.radians(140); ld.spot_blend = .6; ld.shadow_soft_size = .18; o = bpy.data.objects.new("lamp%d" % i, ld); bpy.context.scene.collection.objects.link(o); self.pts.append(o)
        self.cards = []
    def aim(self, az, el, at=(0, 0, 1)):
        d = Vector((math.cos(math.radians(el)) * math.cos(math.radians(az)), math.cos(math.radians(el)) * math.sin(math.radians(az)), math.sin(math.radians(el))))
        self.sun.rotation_quaternion = (-d).to_track_quat("-Z", "Y"); self.sun.matrix_world = Matrix.LocRotScale(self.sun.location, self.sun.rotation_quaternion, None); self.sun["dir_from"] = tuple(d); self.key.location = Vector(at) + d * 400; f = Vector((-d.x, -d.y, .45)); self.fill.rotation_quaternion = (-f).to_track_quat("-Z", "Y")
    def set(self, night, dawn=0.0, az=None, el=None, sky_rot=0.0):
        self.night = night; K.set_night(night); w = bpy.context.scene.world.node_tree.nodes; w["Dawn"].outputs[0].default_value = dawn; w["SkyRot"].inputs["Rotation"].default_value = (0, 0, math.radians(150 + sky_rot))
        day_c = mixc(lin("#fff0d8")[:3], lin("#ffb878")[:3], dawn); s = self.sun.data; s.energy = (6.2 * (1 - night) + .0) * (1 - .25 * dawn) + 1.1 * night; s.color = mixc(day_c, lin("#8fb0ff")[:3], night)
        self.fill.data.energy = .8 * (1 - night) + .05 * night; self.fill.data.color = mixc(lin("#ffd8b8")[:3], lin("#6a80d8")[:3], night); w["Ambient"].inputs[1].default_value = .78 * (1 - night) + 1.1 * night
        K.set_haze(mixc(mixc(lin("#b4d2ec")[:3], lin("#f4c0a0")[:3], dawn * .7), lin("#1c2c5c")[:3], night)); self.aim(-128 if az is None else az, 42 if el is None else el)
        for p in self.pts: p.data.energy = 2600 * max(0, night - .25) / .75
    def look(self, q, f=0):
        """q = looks.unpack(...): colours on top of the plain time of day"""
        s = self.sun.data; s.energy *= q["sun_k"]; s.color = mixc(s.color, q["sun"], q["sun_m"]); w = bpy.context.scene.world.node_tree.nodes; w["Ambient"].inputs[1].default_value *= q["amb_k"]
        K.set_col("SkyTop", q["top"]); K.set_col("SkyHor", q["hor"]); K.set_val("SkyMix", q["sky_m"]); h = K._col_group("HazeCol", lin("#b9d4ea")).nodes["V"].outputs[0].default_value; K.set_haze(mixc(tuple(h)[:3], q["haze"], q["haze_m"])); K.set_val("FogK", q["fog"])
        K.set_col("SeaDeep", q["deep"]); K.set_col("SeaLit", q["lit"]); K.set_val("SeaTime", f / 24.0)
    def near(self, cam, look):
        """the street lamps closest to what the camera sees get the real lights"""
        c = Vector(cam).lerp(Vector(look), .6); ls = sorted(self.R["lamps"], key=lambda p: (p - c).length)
        for o, p in zip(self.pts, ls): o.location = p
