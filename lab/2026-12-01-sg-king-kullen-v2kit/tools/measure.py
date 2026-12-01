# Measure the look of a set of frames (the v2 kit method: numbers, not opinions).
# usage: python3 measure.py <label> <frame glob> ...   -> prints a row per label, writes rows to rows.json
import sys, glob, json, numpy as np, cv2
from skimage import color, morphology, measure

def frame_metrics(path):
    im = cv2.cvtColor(cv2.imread(path), cv2.COLOR_BGR2RGB)
    h0, w0 = im.shape[:2]; im = cv2.resize(im, (540, int(540 * h0 / w0)), interpolation=cv2.INTER_AREA)
    H, W = im.shape[:2]; rgb = im / 255.0
    L = color.rgb2lab(rgb)[..., 0]; hsv = cv2.cvtColor(im, cv2.COLOR_RGB2HSV); S = hsv[..., 1] / 255.0
    keep = np.ones((H, W), bool); keep[int(H * 0.62):int(H * 0.76), :] = False   # caption band out of line/face stats
    m = dict(bright=L.mean(), shadow=(L < 35).mean() * 100, shadow_rel=(L < 0.6 * np.median(L)).mean() * 100,
             sat=S.mean() * 100, contrast=L.std(), burnt=(L > 95).mean() * 100, black=np.percentile(L, 2),
             bottom_vs_mid=L[int(H * .8):].mean() - L[int(H * .35):int(H * .6)].mean())
    # ---- outlines: near-black, low-sat strokes; width = 2 x distance at the skeleton
    ink = (L < 20) & (S < 0.6) & keep
    ink = morphology.remove_small_objects(ink, 30)
    if ink.sum() > 200:
        dist = cv2.distanceTransform(ink.astype(np.uint8), cv2.DIST_L2, 3); sk = morphology.skeletonize(ink)
        wv = 2 * dist[sk]; wv = wv[wv > 0]
        m['line_w'] = float(np.median(wv)); m['line_cv'] = float(wv.std() / wv.mean())
    # ---- faces: big bright low-sat round blobs (the white heads)
    face = (L > 78) & (S < 0.18) & keep
    from scipy.ndimage import binary_fill_holes
    lab = measure.label(binary_fill_holes(morphology.opening(face, morphology.disk(2))))
    falls, asym, tb, cores, hues = [], [], [], [], []
    for r in measure.regionprops(lab):
        if r.area < 0.004 * H * W or r.area > 0.12 * H * W: continue
        if r.solidity < 0.86 or r.eccentricity > 0.8: continue   # holes (eyes, glasses) filled first
        cy_, cx_ = map(int, r.centroid); y0, x0, y1, x1 = r.bbox; ph, pw = int((y1 - y0) * .25), int((x1 - x0) * .25)
        y0, x0, y1, x1 = max(0, y0 - ph), max(0, x0 - pw), min(H, y1 + ph), min(W, x1 + pw)
        grow = binary_fill_holes((L[y0:y1, x0:x1] > 50) & (S[y0:y1, x0:x1] < 0.3)); gl = measure.label(grow)
        lid = gl[cy_ - y0, cx_ - x0]
        if lid == 0: continue
        M = (gl == lid); Lb = L[y0:y1, x0:x1]
        if M.sum() > 2.2 * r.area: continue   # leaked into a pale background
        d = cv2.distanceTransform(M.astype(np.uint8), cv2.DIST_L2, 3); dm = d.max()
        core = (d > 0.5 * dm) & (Lb > 60); rim = (d > 1.5) & (d <= 0.2 * dm) & (Lb > 45)
        yy = np.arange(y1 - y0)[:, None].repeat(x1 - x0, 1); xx = np.arange(x1 - x0)[None, :].repeat(y1 - y0, 0)
        if core.sum() < 30 or rim.sum() < 30: continue
        falls.append(Lb[core].mean() - Lb[rim].mean()); cores.append(Lb[core].mean()); hues.append(color.rgb2lab(rgb[y0:y1, x0:x1])[core][:, 1:].mean(0))
        bot = rim & (yy > cy_ - y0); top = rim & (yy < cy_ - y0)
        if bot.sum() > 10 and top.sum() > 10: tb.append(Lb[top].mean() - Lb[bot].mean())
        ring = morphology.dilation(M, morphology.disk(9)) & ~M & (Lb < 30)
        ry, rx = np.nonzero(ring); c_y, c_x = cy_ - y0, cx_ - x0
        br = ((ry > c_y) & (rx > c_x)).sum(); tl = ((ry < c_y) & (rx < c_x)).sum()
        if br + tl > 20: asym.append(br / max(tl, 1))
    m['faces'] = len(falls); m['face_fall'] = float(np.mean(falls)) if falls else np.nan; m['line_br_tl'] = float(np.median(asym)) if asym else np.nan; m['face_L'] = float(np.mean(cores)) if cores else np.nan; m['face_b'] = float(np.mean([h[1] for h in hues])) if hues else np.nan; m['face_topbot'] = float(np.mean(tb)) if tb else np.nan
    return m

rows = {}
args = sys.argv[1:]
for lab_, pat in zip(args[::2], args[1::2]):
    fs = sorted(glob.glob(pat)); ms = [frame_metrics(f) for f in fs]
    keys = ms[0].keys(); rows[lab_] = {k: float(np.nanmean([x.get(k, np.nan) for x in ms])) for k in keys} | {'n': len(fs)}
    rows[lab_]['faces'] = int(sum(x['faces'] for x in ms))
cols = ['n', 'bright', 'shadow', 'shadow_rel', 'bottom_vs_mid', 'sat', 'contrast', 'burnt', 'black', 'line_w', 'line_cv', 'line_br_tl', 'faces', 'face_fall', 'face_topbot', 'face_L', 'face_b']
print('label'.ljust(10) + ''.join(c.rjust(12) for c in cols))
for k, r in rows.items(): print(k.ljust(10) + ''.join(f'{r.get(c, np.nan):12.2f}' for c in cols))
json.dump(rows, open('rows_' + '_'.join(rows) + '.json', 'w'), indent=1)
