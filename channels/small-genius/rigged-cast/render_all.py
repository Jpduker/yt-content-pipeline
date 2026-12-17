"""The Pink Prison Cell, with both pipelines, one after the other on the graphics card. Safe to stop and start again: finished parts are kept.
  python render_all.py            everything          python render_all.py --test    two seconds of each, to see that all works"""
import os, sys, json, subprocess, time, glob, shutil, ctypes, msvcrt, numpy as np
ROOT = os.path.dirname(os.path.abspath(__file__)); os.chdir(ROOT); sys.path.insert(0, ROOT); TEST = "--test" in sys.argv
import finish as FN, settings
from PIL import Image
KIT1 = os.path.abspath(ROOT + "/../pipeline-compare/winklore"); OUT = os.path.join(ROOT, "FINISHED-TEST" if TEST else "FINISHED"); LOG = os.path.join(ROOT, "render-log.txt"); os.makedirs(OUT, exist_ok=True); os.makedirs(ROOT + "/out", exist_ok=True)
try: sys.stdout.reconfigure(encoding="utf-8", errors="replace")
except Exception: pass
T0 = time.time(); W, HH = 1080, 1920; AT = 18.2      # the test starts here, in seconds
F24 = json.load(open(ROOT + "/film/24/film.json")); F30 = json.load(open(ROOT + "/film/30/film.json"))
def say(*x): s = "[%s] %s" % (time.strftime("%H:%M"), " ".join(map(str, x))); print(s, flush=True); open(LOG, "a", encoding="utf-8").write(s + "\n")
def good(p, n=None):
    if not os.path.exists(p) or os.path.getsize(p) < 5000: return False
    r = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v", "-count_packets", "-show_entries", "stream=nb_read_packets", "-of", "csv=p=0", p], capture_output=True, text=True); c = r.stdout.strip().strip(","); return r.returncode == 0 and c.isdigit() and (n is None or int(c) == n)
def swap(a, b):      # Windows sometimes holds a fresh file for a moment (virus scan, preview)
    for i in range(20):
        try: os.replace(a, b); return
        except PermissionError: time.sleep(1.5)
    os.replace(a, b)
def run(cmd, cwd=ROOT, env=None, show=lambda l: True):
    p = subprocess.Popen(cmd, cwd=cwd, env=env, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, encoding="utf-8", errors="replace"); last = 0; tail = []
    for ln in p.stdout:
        ln = ln.rstrip()
        if not ln: continue
        tail = (tail + [ln])[-12:]
        if show(ln) and time.time() - last > 20: last = time.time(); print("      " + ln[-110:], flush=True)
    p.wait(); open(LOG, "a", encoding="utf-8").write("\n".join(tail) + "\n"); return p.returncode


def kit1(out):
    """three.js: the film in short pieces, so a stop costs a few minutes at most"""
    pd = ROOT + ("/out/stick1-test" if TEST else "/out/stick1"); os.makedirs(pd, exist_ok=True); CH = 100; nf = F30["nf"]; R = [(a, min(nf, a + CH) - 1) for a in range(0, nf, CH)]; f0 = 0; cli = KIT1 + "/node_modules/@remotion/cli/remotion-cli.js"
    if TEST: f0 = round(AT * 30); R = [(f0, f0 + 59)]
    for i, (a, b) in enumerate(R):
        p = "%s/p%04d.mp4" % (pd, a)
        for go in range(4):
            if good(p, b - a + 1): break
            say("   piece %d of %d%s" % (i + 1, len(R), " (again, gently)" if go else "")); t = time.time()
            run(["node", cli, "render", "shorts/pink-cell/index.tsx", "Cell", p, "--frames=%d-%d" % (a, b), "--crf=14", "--gl=angle", "--concurrency=%d" % (2 if go == 0 else 1), "--timeout=180000", "--overwrite"], KIT1); d = (time.time() - t) / 60; say("      %.1f minutes, about %.0f minutes left for this version" % (d, d * (len(R) - i - 1)))
            if go and not good(p, b - a + 1): time.sleep(15)
        else: raise RuntimeError("piece %d does not render, see render-log.txt" % (i + 1))
    say("   captions and sound"); C = FN.Captions("kit1"); n = R[-1][1] - f0 + 1; tmp = out[:-4] + "_part.mp4"; w = FN.writer(tmp, 30, n, t0=f0 / 30); k = 0
    for a, b in R:
        r = subprocess.Popen(["ffmpeg", "-v", "error", "-i", "%s/p%04d.mp4" % (pd, a), "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], stdout=subprocess.PIPE)
        while True:
            x = r.stdout.read(W * HH * 3)
            if len(x) < W * HH * 3: break
            w.stdin.write(C.draw(Image.frombuffer("RGB", (W, HH), x, "raw", "RGB", 0, 1).copy(), (f0 + k) / 30).tobytes()); k += 1
        r.wait()
    w.stdin.close()
    if w.wait() or k != n: raise RuntimeError("the video could not be written (%d of %d frames)" % (k, n))
    swap(tmp, out)


def ours(out):
    """Blender: one picture per frame; what is there already is skipped"""
    d = ROOT + ("/out/stick2-test" if TEST else "/out/stick2"); os.makedirs(d, exist_ok=True); a, b = (round(AT * 24), round(AT * 24) + 47) if TEST else (0, F24["nf"] - 1); env = dict(os.environ, BLENDER_USER_RESOURCES=ROOT + "\\.blender_user")
    def missing():
        L = []
        for f in range(a, b + 1):
            p = "%s/f%04d.png" % (d, f)
            try: im = Image.open(p); im.load(); ok = im.size == (W, HH)
            except Exception: ok = False
            if not ok:
                L.append(f)
                if os.path.exists(p): os.remove(p)
        return L
    for go in range(8):
        m = missing()
        if not m: break
        say("   %d frames to render%s" % (len(m), "" if go == 0 else " (carrying on)")); run([settings.BLENDER, "-b", "-y", "--factory-startup", "-P", ROOT + "/blender/film.py", "--", d, "--frames", "%d-%d" % (a, b), "--pct", "100", "--spp", "32"], env=env, show=lambda l: l.startswith("FRAME"))
    else: raise RuntimeError("%d frames are missing" % len(missing()))
    say("   colour, captions and sound"); C = FN.Captions("ours"); tmp = out[:-4] + "_part.mp4"; w = FN.writer(tmp, 24, b - a + 1, t0=a / 24); LS = F24["shots"]
    for f in range(a, b + 1): L = next(s["light"] for s in LS if s["f0"] <= f < s["f1"]); w.stdin.write(C.draw(Image.fromarray(FN.grade(np.asarray(Image.open("%s/f%04d.png" % (d, f)).convert("RGB")), L)), f / 24).tobytes())
    w.stdin.close()
    if w.wait(): raise RuntimeError("the video could not be written")
    swap(tmp, out)


def main():
    k = open(ROOT + "/render.lock", "w")
    try: msvcrt.locking(k.fileno(), msvcrt.LK_NBLCK, 1)
    except OSError: print("\n  The render is already running in another window. This one closes.\n"); return
    ctypes.windll.kernel32.SetThreadExecutionState(0x80000001)      # no sleep while this window is open
    ps = subprocess.run(["powershell", "-NoProfile", "-Command", "(Get-CimInstance Win32_Process -Filter \"Name='blender.exe'\" | ? {$_.CommandLine -match ' -b '} | Measure-Object).Count"], capture_output=True, text=True).stdout.strip()
    if ps not in ("", "0"): say("Another Blender render is using the graphics card. Wait until it is done, then start this again."); return
    if shutil.disk_usage(ROOT).free < 12e9: say("Less than 12 GB is free on the disk. Please make some room first."); return
    say("START", "(test)" if TEST else ""); bad = []; J = [("cartoon-shorts-kit", kit1, "1-cartoon-shorts-kit.mp4"), ("our pipeline", ours, "2-our-pipeline.mp4")]
    for i, (nm, fn, f) in enumerate(J):
        o = os.path.join(OUT, f); t = time.time()
        if not TEST and good(o): say("%d/2 %s is finished already" % (i + 1, nm)); continue
        say("%d/2 %s" % (i + 1, nm))
        try: fn(o); say("%d/2 %s is ready (%.1f minutes)" % (i + 1, nm, (time.time() - t) / 60))
        except (Exception, SystemExit) as e: bad.append(nm); say("%d/2 %s STOPPED: %s" % (i + 1, nm, e))
    P = [os.path.join(OUT, j[2]) for j in J]; c = os.path.join(OUT, "3-side-by-side.mp4")
    if all(map(good, P)) and not bad and (TEST or not good(c)): say("side by side"); subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", P[0], "-i", P[1], "-filter_complex", "[0:v]fps=30,scale=1080:1920[a];[1:v]fps=30,scale=1080:1920[b];[a][b]hstack=2:shortest=1[v]", "-map", "[v]", "-map", "1:a", "-c:v", "libx264", "-crf", "19", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", c], check=True)
    say(("ALL DONE" if not bad else "NOT FINISHED: " + ", ".join(bad) + ". Double-click the .bat again, it carries on where it stopped.") + "  (%.0f minutes)" % ((time.time() - T0) / 60))
    if not bad and not TEST: os.startfile(OUT)
if __name__ == "__main__": main()
