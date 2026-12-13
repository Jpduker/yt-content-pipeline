"""the few shared Blender helpers the engine needs (lights, empties, render settings)"""
import bpy, math, os, sys
from mathutils import Vector
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import settings
A = settings.TEXTURES


def lin(h, a=1.0):
    h = h.lstrip("#"); return tuple(((int(h[i:i + 2], 16) / 255) ** 2.2) for i in (0, 2, 4)) + (a,)


def link(o, coll=None):
    (coll or bpy.context.scene.collection).objects.link(o); return o


def empty(name, loc=(0, 0, 0)):
    e = bpy.data.objects.new(name, None); e.location = loc; return link(e)


def render_settings(samples=160, w=1080, h=1920):
    sc = bpy.context.scene
    sc.render.engine = "CYCLES"; sc.cycles.device = "GPU"
    try:
        pr = bpy.context.preferences.addons["cycles"].preferences; pr.compute_device_type = "OPTIX"; pr.get_devices()
        for d in pr.devices: d.use = True
    except Exception as e: print("gpu", e)
    sc.cycles.samples = samples; sc.cycles.seed = 0; sc.cycles.use_animated_seed = False
    sc.cycles.use_adaptive_sampling = False   # flicker lock: every pixel the same sample count
    sc.cycles.use_denoising = True; sc.cycles.denoiser = "OPENIMAGEDENOISE"
    try: sc.cycles.denoising_prefilter = "ACCURATE"; sc.cycles.denoising_quality = "HIGH"
    except Exception: pass
    sc.cycles.max_bounces = 8; sc.cycles.diffuse_bounces = 3; sc.cycles.glossy_bounces = 3; sc.cycles.transmission_bounces = 8
    sc.cycles.volume_bounces = 1; sc.cycles.transparent_max_bounces = 32
    sc.cycles.sample_clamp_indirect = 8.0; sc.cycles.caustics_reflective = False; sc.cycles.caustics_refractive = False
    sc.render.use_motion_blur = False
    sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = w, h, 100
    sc.view_settings.view_transform = "AgX"; sc.view_settings.look = "AgX - Medium High Contrast"
    sc.render.image_settings.file_format = "PNG"; sc.render.image_settings.color_depth = "16"
    sc.render.film_transparent = False


def sun(az, el, energy, color="#ffffff", angle=1.5, name="sun", shadow=True):
    """sun coming FROM azimuth az (deg, 0 = +X, 90 = +Y) at elevation el (deg). shadow=False -> a fill: it lights, casts nothing
    (r3d, user: "extra suns are ok if they don't make shadows... shadows in both directions don't make sense")"""
    ld = bpy.data.lights.new(name, "SUN"); ld.energy = energy; ld.color = lin(color)[:3]; ld.angle = math.radians(angle); ld.use_shadow = shadow
    o = link(bpy.data.objects.new(name, ld))
    d = -Vector((math.cos(math.radians(el)) * math.cos(math.radians(az)), math.cos(math.radians(el)) * math.sin(math.radians(az)), math.sin(math.radians(el))))
    o.rotation_mode = "QUATERNION"; o.rotation_quaternion = d.to_track_quat("-Z", "Y")
    o["dir_from"] = tuple(-d)
    return o
