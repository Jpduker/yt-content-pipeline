"""How Mine Salting Worked, in the harbour films' world: three pictures (cartoon-shorts-kit cast, BTI cast, our Blender pipeline), each finished twice
(the word-for-word voice and our own words). One after the other on the graphics card. Safe to stop and start again: finished parts are kept.
  python render_mine.py            everything          python render_mine.py --test    one second of each, to see that all works"""
import os, sys, subprocess, time, glob, shutil, ctypes, msvcrt
ROOT = os.path.dirname(os.path.abspath(__file__)); TEST = "--test" in sys.argv; FPS, NF, CH = 30, 2322, 120
OUT = os.path.join(ROOT, "FINISHED-MINE-TEST" if TEST else "FINISHED-MINE"); LOG = os.path.join(ROOT, "render-mine-log.txt"); os.makedirs(OUT, exist_ok=True); os.chdir(ROOT)
try: sys.stdout.reconfigure(encoding="utf-8", errors="replace")
except Exception: pass
T0 = time.time()
def say(*x):
    s = "[%s] %s" % (time.strftime("%H:%M"), " ".join(map(str, x))); print(s, flush=True); open(LOG, "a", encoding="utf-8").write(s + "\n")
def good(p, n=None):
    if not os.path.exists(p) or os.path.getsize(p) < 5000: return False
    r = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v", "-count_packets", "-show_entries", "stream=nb_read_packets", "-of", "csv=p=0", p], capture_output=True, text=True)
    v = r.stdout.strip().strip(","); return r.returncode == 0 and v.isdigit() and (n is None or int(v) == n)
def run(cmd, cwd):
    with open(LOG, "a", encoding="utf-8") as fh:
        p = subprocess.Popen(cmd, cwd=cwd, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, encoding="utf-8", errors="replace"); last = 0; tail = []
        for ln in p.stdout:
            ln = ln.rstrip()
            if not ln or "fallback" in ln: continue
            tail = (tail + [ln])[-12:]
            if time.time() - last > 20: last = time.time(); print("      " + ln[-110:], flush=True)
        p.wait(); fh.write("\n".join(tail) + "\n"); return p.returncode

def web(name, comp):
    """the three.js kit: the film in short pieces, so a stop costs a few minutes at most"""
    d = os.path.join(ROOT, "winklore"); pd = os.path.join(d, "out", "mine-" + comp); os.makedirs(pd, exist_ok=True); cli = os.path.join(d, "node_modules", "@remotion", "cli", "remotion-cli.js")
    R = [(60, 89)] if TEST else [(a, min(NF, a + CH) - 1) for a in range(0, NF, CH)]
    for i, (a, b) in enumerate(R):
        p = os.path.join(pd, "%s%04d.mp4" % ("test" if TEST else "p", a))
        for go in range(4):
            if good(p, b - a + 1): break
            say("   %s: piece %d of %d%s" % (name, i + 1, len(R), " (again, gently)" if go else "")); t = time.time()
            run(["node", cli, "render", "shorts/minetown/index.tsx", comp, p, "--frames=%d-%d" % (a, b), "--crf=14", "--gl=angle", "--concurrency=%d" % (2 if go == 0 else 1), "--timeout=180000", "--overwrite"], d); say("      %.1f minutes" % ((time.time() - t) / 60))
            if go and not good(p, b - a + 1): time.sleep(15)
        else: raise RuntimeError("%s: piece %d does not render, see render-mine-log.txt" % (name, i + 1))
    l = os.path.join(pd, "list.txt"); open(l, "w").write("".join("file '%s%04d.mp4'\n" % ("test" if TEST else "p", a) for a, _ in R)); s = os.path.join(d, "out", "mine-silent-%s.mp4" % comp)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", l, "-c", "copy", s], check=True); return s

def ours():
    """our Blender pipeline (storykit): frames, then one silent picture"""
    K = os.path.join(ROOT, "ours", "storykit"); ST = os.path.join(K, "stories", "minetown")
    for p in (K, os.path.join(K, "engine"), os.path.join(K, "engine", "chars")): sys.path.insert(0, p)
    import make; F = make.plan(ST); d = os.path.join(ST, "build", "test" if TEST else "final"); make.A[:] = []
    if TEST: make.frames(F, ST, d, "--pct", "100", "--spp", "32", "--mb", "--frames", "49-72")
    else: make.frames(F, ST, d, "--pct", "100", "--spp", "32", "--mb", passes=8)
    fs = sorted(glob.glob(os.path.join(d, "f????.png"))); n = len(fs)
    if not TEST and n < F["nf"]: raise RuntimeError("%d frames of ours are missing, start the .bat again" % (F["nf"] - n))
    s = os.path.join(ST, "build", "silent-test.mp4" if TEST else "silent.mp4"); a = int(os.path.basename(fs[0])[1:5])
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-framerate", "24", "-start_number", str(a), "-i", os.path.join(d, "f%04d.png"), "-c:v", "libx264", "-crf", "14", "-pix_fmt", "yuv420p", s], check=True); return s

def finish(src, out):
    for v in ("own", "script"):
        o = out % v
        if not TEST and good(o): continue
        if run([sys.executable, "-X", "utf8", os.path.join(ROOT, "mine", "finish_harbour.py"), v, src, o], ROOT) or not good(o): raise RuntimeError("the sound and captions could not be added: " + o)

def main():
    k = open(os.path.join(ROOT, "render.lock"), "w")
    try: msvcrt.locking(k.fileno(), msvcrt.LK_NBLCK, 1)
    except OSError: print("\n  A render is already running in another window. This one closes.\n"); return
    ctypes.windll.kernel32.SetThreadExecutionState(0x80000001)      # no sleep while this window is open
    ps = subprocess.run(["powershell", "-NoProfile", "-Command", "(Get-CimInstance Win32_Process -Filter \"Name='blender.exe'\" | ? {$_.CommandLine -match ' -b '} | Measure-Object).Count"], capture_output=True, text=True).stdout.strip()
    if ps not in ("", "0"): say("Another Blender render is using the graphics card. Wait until it is done, then start this again."); return
    if shutil.disk_usage(ROOT).free < 12e9: say("Less than 12 GB is free on the disk. Please make some room first."); return
    say("START", "(test)" if TEST else ""); bad = []
    jobs = [("cartoon-shorts-kit", "1-cartoon-shorts-kit-%s.mp4", lambda: web("cartoon-shorts-kit", "MineKit")),
            ("BTI cast", "BTI-%s.mp4", lambda: web("BTI", "MineBti")),
            ("our pipeline", "3-our-pipeline-%s.mp4", ours)]
    only = [a for a in sys.argv[1:] if a in ("kit", "bti", "ours")]
    if only: jobs = [j for j, key in zip(jobs, ("kit", "bti", "ours")) if key in only]
    for i, (nm, f, fn) in enumerate(jobs):
        o = os.path.join(OUT, f); t = time.time()
        if not TEST and good(o % "own") and good(o % "script"): say("%d/%d %s is finished already" % (i + 1, len(jobs), nm)); continue
        say("%d/%d %s" % (i + 1, len(jobs), nm))
        try: finish(fn(), o); say("%d/%d %s is ready (%.0f minutes)" % (i + 1, len(jobs), nm, (time.time() - t) / 60))
        except (Exception, SystemExit) as e: bad.append(nm); say("%d/%d %s STOPPED: %s" % (i + 1, len(jobs), nm, e))
    say(("ALL DONE" if not bad else "NOT FINISHED: " + ", ".join(bad) + ". Double-click the .bat again, it carries on where it stopped.") + "  (%.0f minutes)" % ((time.time() - T0) / 60))
    if not bad and not TEST: os.startfile(OUT)
if __name__ == "__main__": main()
