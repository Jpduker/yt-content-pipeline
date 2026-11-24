#!/usr/bin/env python3
"""Zernio publishing helper for a Between the Ifs week (see workflows/publish-zernio.md).

Every video of a week gets a two-digit number NN = its row in the publish json (01..35).
The SAME NN prefixes the upload copy of the video and its thumbnail, so a pairing can always be checked
by reading two file names. Nothing here talks to Zernio: Claude does that with the Zernio connector.

  python3 pipeline/zernio_week.py collect  <publish.json> [--shift-days -5]   -> render/collect-upload-<date>.bat (Windows, fast copy)
  python3 pipeline/zernio_week.py prompt   <publish.json> <briefs.json>       -> render/thumbs-<date>/GEMINI-PROMPT.md
  python3 pipeline/zernio_week.py thumbs   <publish.json> <thumb_dir>         -> checks names/sizes, QA sheets + upload JPGs
  python3 pipeline/zernio_week.py posts    <publish.json> <uploads.json> [--shift-days -5]  -> posts-<date>.json (payloads)
  python3 pipeline/zernio_week.py verify   <posts_list.json>                  -> exit 1 on any video/thumbnail NN mismatch

uploads.json = {"<file name as uploaded>": "<Zernio URL>"} copied from media_check_upload_status (videos and thumbnails).
"""
import json, os, re, sys, datetime as dt

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
WHATIF = os.path.join(ROOT, 'channels', 'stickman', 'what-if')
YT_ACCOUNT = '6b044fec35c58c8899477126'   # Zernio account id of YouTube "betweentheifs"
NN = re.compile(r'(?:^|_)(\d{2})-')


def load(p):
    return json.load(open(p, encoding='utf-8'))


def slug(item):
    """Short stable name: o29-believe-strength, wi20-short-1, wi20-power-a-day (long)."""
    f = item['file'].split('/')
    if item['kind'] == 'long':
        return '-'.join(f[0].split('-')[3:])
    return os.path.splitext(f[-1])[0].replace('-9x16', '')


def ext_id(item):
    s = slug(item)
    if item['kind'] == 'long':
        return 'bti-' + s.split('-')[0]
    if item['kind'].startswith('cut-'):
        return 'bti-%s-c%s' % (s.split('-')[0], item['kind'][-1])
    return 'bti-' + s.split('-')[0]


def when(item, shift):
    t = dt.datetime.fromisoformat(item['publishAt']) + dt.timedelta(days=shift)
    return t.isoformat()


def nn_of(name):
    m = NN.search(os.path.basename(name))
    return m.group(1) if m else None


def collect(pub, shift):
    items = load(pub); d0 = when(items[0], shift)[:10]
    out = 'upload-' + d0; L = ['@echo off', 'rem Copies the rendered finals into one folder, numbered NN-, for the Zernio upload page',
                                 'cd /d "%~dp0.."', 'if not exist "render\\%s" mkdir "render\\%s"' % (out, out)]
    for n, i in enumerate(items, 1):
        src = i['file'].replace('/', '\\'); dst = 'render\\%s\\%02d-%s' % (out, n, os.path.basename(i['file']))
        L.append('if exist "%s" (copy /y "%s" "%s" >nul && echo %02d copied) else (echo %02d NOT RENDERED: %s)' % (src, src, dst, n, n, src))
    L += ['start "" "render\\%s"' % out, 'pause']
    p = os.path.join(WHATIF, 'render', 'collect-%s.bat' % out)
    open(p, 'w', newline='\r\n').write('\n'.join(L) + '\n'); print(p)


def prompt(pub, briefs):
    """briefs.json: {"NN": {"text": "HEADLINE", "scene": "one moment"}} written by Claude from each spec/script."""
    items = load(pub); B = load(briefs); d0 = items[0]['publishAt'][:10]
    tpl = open(os.path.join(HERE, 'templates', 'thumb-prompt-head.md'), encoding='utf-8').read()
    rows = []
    for n, i in enumerate(items, 1):
        k = '%02d' % n; b = B[k]; fmt = '16:9' if i['kind'] == 'long' else '9:16'
        rows.append('%d. `%s-%s.png` | %s | %s | %s' % (n, k, slug(i), fmt, b['text'], b['scene']))
    txt = tpl.replace('{{DATE}}', d0).replace('{{COUNT}}', str(len(items))).replace('{{ROWS}}', '\n'.join(rows))
    d = os.path.join(WHATIF, 'render', 'thumbs-' + d0); os.makedirs(d, exist_ok=True)
    p = os.path.join(d, 'GEMINI-PROMPT.md'); open(p, 'w', encoding='utf-8').write(txt); print(p)


def thumbs(pub, tdir):
    from PIL import Image, ImageDraw
    items = load(pub); bad = []; files = {}
    for f in os.listdir(tdir):
        if nn_of(f) and f.lower().endswith(('.png', '.jpg', '.jpeg')):
            files[nn_of(f)] = f
    for n, i in enumerate(items, 1):
        k = '%02d' % n; want = '%s-%s' % (k, slug(i)); f = files.get(k)
        size = (1280, 720) if i['kind'] == 'long' else (1080, 1920)
        if not f: bad.append('%s missing' % want); continue
        if not os.path.splitext(f)[0] == want: bad.append('%s: name is %s' % (want, f))
        im = Image.open(os.path.join(tdir, f))
        if im.size != size: bad.append('%s: size %s, want %s' % (f, im.size, size))
    out = os.path.join(tdir, '_upload'); os.makedirs(out, exist_ok=True)
    for k, f in sorted(files.items()):   # JPG copies (≈300 KB) so up to 12 fit in one browser upload (3.8 MB cap)
        Image.open(os.path.join(tdir, f)).convert('RGB').save(os.path.join(out, os.path.splitext(f)[0] + '.jpg'), quality=90)
    # labelled QA sheets: Claude must OPEN these and compare each headline/scene with its title
    sh = [f for k, f in sorted(files.items()) if Image.open(os.path.join(tdir, f)).size[1] > Image.open(os.path.join(tdir, f)).size[0]]
    lg = [f for k, f in sorted(files.items()) if f not in sh]
    def sheet(fs, w, h, cols, name):
        if not fs: return
        rows = (len(fs) + cols - 1) // cols; S = Image.new('RGB', (cols * w, rows * (h + 30)), 'white'); dr = ImageDraw.Draw(S)
        for j, f in enumerate(fs):
            x, y = (j % cols) * w, (j // cols) * (h + 30); S.paste(Image.open(os.path.join(tdir, f)).convert('RGB').resize((w, h)), (x, y + 30)); dr.text((x + 4, y + 8), f, fill='black')
        S.save(os.path.join(out, name), quality=85)
    for j in range(0, len(sh), 7): sheet(sh[j:j + 7], 360, 640, 7, 'qa-shorts-%d.jpg' % (j // 7 + 1))
    for j in range(0, len(lg), 4): sheet(lg[j:j + 4], 800, 450, 2, 'qa-long-%d.jpg' % (j // 4 + 1))
    print('\n'.join(bad) if bad else 'THUMBS-OK %d files' % len(files)); sys.exit(1 if bad else 0)


def posts(pub, uploads, shift):
    items = load(pub); U = load(uploads); out = []; bad = []
    byn = {}
    for name, url in U.items():
        k = nn_of(name)
        if k: byn.setdefault(k, {})['video' if name.lower().endswith('.mp4') else 'thumb'] = url
    for n, i in enumerate(items, 1):
        k = '%02d' % n; u = byn.get(k, {})
        if 'video' not in u: bad.append('%s %s: video not uploaded yet' % (k, ext_id(i))); continue
        if 'thumb' not in u: bad.append('%s %s: thumbnail not uploaded' % (k, ext_id(i))); continue
        if not (nn_of(u['video']) == nn_of(u['thumb']) == k): bad.append('%s: NN mismatch %s / %s' % (k, u['video'], u['thumb'])); continue
        out.append({'NN': k, 'name': 'posts_create_post', 'arguments': {
            'content': i['description'], 'title': i['title'], 'external_id': ext_id(i), 'tags': i['tags'],
            'scheduled_for': when(i, shift),
            'media_items': [{'type': 'video', 'url': u['video'], 'thumbnail': u['thumb']}],
            'platforms': [{'platform': 'youtube', 'accountId': YT_ACCOUNT, 'platformSpecificData': {
                'title': i['title'], 'visibility': 'public', 'madeForKids': bool(i.get('madeForKids', False)), 'categoryId': '1'}}]}})
    d0 = when(items[0], shift)[:10]; p = os.path.join(WHATIF, 'render', 'posts-%s.json' % d0)
    json.dump(out, open(p, 'w', encoding='utf-8'), indent=1, ensure_ascii=False)
    print(p, '| ready:', len(out)); print('\n'.join(bad))


def verify(listing):
    d = load(listing); P = d.get('posts', d); bad = 0
    for p in P:
        m = (p.get('mediaItems') or [{}])[0]; v, t = nn_of(m.get('url', '')), nn_of(m.get('thumbnail', '') or '')
        ok = v and t and v == t
        bad += not ok; print('%s %-14s video %s thumb %s %s' % ('OK ' if ok else 'BAD', p.get('externalId'), v, t, p.get('scheduledFor')))
    print('ALL %d PAIRS MATCH' % len(P) if not bad else '%d BAD' % bad); sys.exit(1 if bad else 0)


if __name__ == '__main__':
    a = sys.argv[1:]; shift = 0
    if '--shift-days' in a: i = a.index('--shift-days'); shift = int(a[i + 1]); del a[i:i + 2]
    cmd = a[0]
    if cmd == 'collect': collect(a[1], shift)
    elif cmd == 'prompt': prompt(a[1], a[2])
    elif cmd == 'thumbs': thumbs(a[1], a[2])
    elif cmd == 'posts': posts(a[1], a[2], shift)
    elif cmd == 'verify': verify(a[1])
    else: print(__doc__)
