"""Real volumetric clouds for the village sky: noise-eroded balls of density, lit through the volume by a sun from the upper left.
python shorts/tittu/make_clouds.py  ->  public/tittu/cloud-0..5.png (colour = light 0..1 in grey, alpha = cover), about a minute each on a normal processor."""
import numpy as np, os, sys
from scipy.ndimage import zoom, gaussian_filter
from PIL import Image
W, H, D = 640, 320, 192
def noise(rs, n):
    a = rs.random((max(2, n * D // W) + 2, max(2, n * H // W) + 2, n + 2)).astype(np.float32)
    z = zoom(a, (D / (a.shape[0] - 1.01), H / (a.shape[1] - 1.01), W / (a.shape[2] - 1.01)), order=1)
    return z[:D, :H, :W]
def cloud(seed, wide, tall, n):
    rs = np.random.default_rng(seed); z, y, x = np.meshgrid(np.linspace(-.6, .6, D, dtype=np.float32), np.linspace(0, 1, H, dtype=np.float32), np.linspace(-1, 1, W, dtype=np.float32), indexing="ij")
    f = np.full((D, H, W), -1.0, np.float32)
    for i in range(n):      # a flat base and a cauliflower top: big balls low in the middle, small ones climbing on them
        u = rs.uniform(-1, 1); u = np.sign(u) * abs(u) ** 1.2; env = (1 - u * u) ** .7; r = rs.uniform(.09, .2) * (.55 + .6 * env); cx = u * wide; cy = .17 + r * .3 + rs.uniform(0, 1) * tall * env; cz = rs.uniform(-.25, .25) * env
        d = 1 - np.sqrt((x - cx) ** 2 + ((y - cy) * .52 * 1.9) ** 2 + (z - cz) ** 2) / r; np.maximum(f, d, out=f)
    e = sum(noise(rs, k) * a for k, a in ((9, .42), (20, .27), (44, .17), (95, .1), (190, .06))); e = 1 - np.abs(2 * e - 1.0) * 1.5
    dens = np.clip((f - .62 * (1 - e) + .16) * 5.5, 0, 1) * np.clip((y - .115 - .02 * e) * 26, 0, 1)
    # light through the volume: shear so that the sun ray runs straight down the y axis, add up, shear back
    sh = 0.55; L = np.zeros_like(dens); acc = np.zeros((D, W), np.float32)
    for j in range(H - 1, -1, -1):
        acc = np.roll(acc, 1, axis=1) if (j * sh) % 1 < sh else acc; acc = np.roll(acc, -1, axis=0) if j % 3 == 0 else acc
        L[:, j] = acc; acc = acc * .9965 + dens[:, j]
    L = gaussian_filter(L, (1.5, 3, 1.5))
    light = .60 * np.exp(-L * .10) + .40 * np.exp(-L * .018); powder = 1 - .35 * np.exp(-dens * 6)
    T = np.ones((H, W), np.float32); C = np.zeros((H, W), np.float32)
    for k in range(D - 1, -1, -1):
        a = 1 - np.exp(-dens[k] * .17); C += T * a * light[k] * powder[k]; T *= 1 - a
    A = 1 - T; C = C / np.maximum(A, 1e-3); A = np.clip((A - .04) / .9, 0, 1); C = np.clip((C - .1) / .72, 0, 1) ** .8
    im = Image.fromarray((np.dstack([C, C, C, A])[::-1] * 255).astype(np.uint8), "RGBA"); return im.resize((W * 2, H * 2), Image.LANCZOS)
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../public/tittu"); os.makedirs(out, exist_ok=True)
for i, a in enumerate([(3, .78, .42, 42), (8, .6, .5, 34), (21, .82, .24, 40), (34, .5, .36, 26), (55, .84, .33, 46), (77, .4, .22, 18)]):
    if len(sys.argv) < 2 or str(i) in sys.argv[1:]: cloud(*a).save(f"{out}/cloud-{i}.png"); print("cloud", i, flush=True)
