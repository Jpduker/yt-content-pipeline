"""G6 review sheets for a whole week (2026-11-25): one row per Short, one tile per shot (the middle of each shot, plus the start of
any moving shot), labelled with the shot id, the camera move and the words spoken there. Renders low-res stills in the cloud.
Usage (lemo root): python3 week_sheet.py <week_shorts_dir> <out_prefix> [rows_per_sheet]"""
import sys, os, json, glob, subprocess
from PIL import Image, ImageDraw
SH, OUT = sys.argv[1], sys.argv[2]; RPS = int(sys.argv[3]) if len(sys.argv) > 3 else 7
HERE = os.path.dirname(os.path.abspath(__file__)); LEMO = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
rows = []
for d in sorted(glob.glob(os.path.join(SH, '*', ''))):
    T = json.load(open(d + 'timeline.json')); tiles = []
    for s in T['shots']:
        tm = round((s['a'] + s['b']) / 2, 2); words = ' '.join(w[0] for v in s['vo'] for w in v.get('w', []))[:44]
        tiles.append((tm, s['id'], s['cam'].get('move', s['cam'].get('type', '')), words))
    tmp = f'/tmp/wsheet/{os.path.basename(d.rstrip("/"))}'; os.makedirs(tmp, exist_ok=True)
    for f in glob.glob(tmp + '/*.jpg'): os.remove(f)
    subprocess.run(['node', 'core/render/still.mjs', d] + [str(t[0]) for t in tiles] + ['--size', '360x640', '--q', 'ss=1', '--prefix', 's_', '--out', tmp], cwd=LEMO, capture_output=True, timeout=900)
    rows.append((T['code'], T['title'], tiles, tmp))
    print(T['code'], len(tiles), 'tiles', flush=True)
tw, th = 180, 320
for k in range(0, len(rows), RPS):
    part = rows[k:k + RPS]; cols = max(len(r[2]) for r in part)
    im = Image.new('RGB', (140 + cols * tw, len(part) * (th + 30)), 'white'); dr = ImageDraw.Draw(im)
    for i, (code, title, tiles, tmp) in enumerate(part):
        y = i * (th + 30); dr.text((4, y + 4), code, fill='black'); dr.text((4, y + 18), title[:22], fill='gray'); dr.text((4, y + 32), title[22:44], fill='gray')
        for j, (tm, sid, mv, words) in enumerate(tiles):
            p = os.path.join(tmp, f's_{tm}.jpg')
            if not os.path.exists(p):
                cand = [f for f in os.listdir(tmp) if f.startswith('s_')]; p = os.path.join(tmp, min(cand, key=lambda f: abs(float(f[2:-4]) - tm))) if cand else None
            x = 140 + j * tw
            if p: im.paste(Image.open(p).resize((tw, th)), (x, y + 28))
            dr.text((x + 2, y + 2), f'{sid} · {mv}', fill='black'); dr.text((x + 2, y + 15), words[:30], fill='blue')
    im.save(f'{OUT}_{k // RPS}.jpg', quality=80); print('sheet', f'{OUT}_{k // RPS}.jpg')
