"""Renders the same story with all three pipelines, one after the other, on the graphics card. Safe to stop and start again: finished parts are kept.
  python render_all.py            everything          python render_all.py --test    a few seconds of each, to see that all works"""
import os, sys, json, subprocess, time, glob, shutil, ctypes, msvcrt
ROOT = os.path.dirname(os.path.abspath(__file__)); KIT = os.path.join(ROOT, "ours", "storykit"); STORY = os.path.join(KIT, "stories", "pink-house"); B = os.path.join(STORY, "build"); TEST = "--test" in sys.argv
OUT = os.path.join(ROOT, "FINISHED-TEST" if TEST else "FINISHED"); LOG = os.path.join(ROOT, "render-log.txt"); os.makedirs(OUT, exist_ok=True); os.chdir(ROOT)
for p in (KIT, os.path.join(KIT, "engine"), os.path.join(KIT, "engine", "chars")): sys.path.insert(0, p)
try: sys.stdout.reconfigure(encoding="utf-8", errors="replace")
except Exception: pass
T0 = time.time(); NF, FPS, CH = 1254, 30, 114
def say(*x):
    s = "[%s] %s" % (time.strftime("%H:%M"), " ".join(map(str, x))); print(s, flush=True); open(LOG, "a", encoding="utf-8").write(s + "\n")
def good(p, n=None):
    if not os.path.exists(p) or os.path.getsize(p) < 5000: return False
    r = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v", "-count_packets", "-show_entries", "stream=nb_read_packets", "-of", "csv=p=0", p], capture_output=True, text=True); return r.returncode == 0 and r.stdout.strip().strip(",").isdigit() and (n is None or int(r.stdout.strip().strip(",")) == n)


def sound():
    if not os.path.exists(os.path.join(B, "audio", "mix.wav")) or not os.path.exists(os.path.join(B, "film.json")): run([sys.executable, "-c", "import sys,os;sys.argv=['make.py','x'];sys.path.insert(0,'.');import make;s=os.path.join(make.STORIES,'pink-house');make.plan(s);make.sound(s)"], KIT)
def run(cmd, cwd):
    with open(LOG, "a", encoding="utf-8") as fh:
        p = subprocess.Popen(cmd, cwd=cwd, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, encoding="utf-8", errors="replace"); last = 0; tail = []
        for ln in p.stdout:
            ln = ln.rstrip()
            if not ln or "fallback" in ln: continue
            tail = (tail + [ln])[-12:]
            if time.time() - last > 20: last = time.time(); print("      " + ln[-110:], flush=True)
        p.wait(); fh.write("\n".join(tail) + "\n"); return p.returncode


def web(name, folder, entry):
    """a three.js kit: the film in 11 short pieces, so a stop costs a few minutes at most"""
    d = os.path.join(ROOT, folder); pd = os.path.join(d, "out", "parts"); os.makedirs(pd, exist_ok=True); cli = os.path.join(d, "node_modules", "@remotion", "cli", "remotion-cli.js"); R = [(a, min(NF, a + CH) - 1) for a in range(0, NF, CH)]
    if TEST: R = [(60, 89)]
    for i, (a, b) in enumerate(R):
        p = os.path.join(pd, "%s%04d.mp4" % ("test" if TEST else "p", a))
        for go in range(4):
            if good(p, b - a + 1): break
            say("   %s: piece %d of %d%s" % (name, i + 1, len(R), " (again, gently)" if go else "")); t = time.time()
            run(["node", cli, "render", entry, "Pink", p, "--frames=%d-%d" % (a, b), "--crf=14", "--gl=angle", "--concurrency=%d" % (2 if go == 0 else 1), "--timeout=180000", "--overwrite"], d); say("      %.1f minutes" % ((time.time() - t) / 60))
            if go and not good(p, b - a + 1): time.sleep(15)
        else: raise RuntimeError("%s: piece %d does not render, see render-log.txt" % (name, i + 1))
    l = os.path.join(pd, "list.txt"); open(l, "w").write("".join("file '%s%04d.mp4'\n" % ("test" if TEST else "p", a) for a, _ in R)); s = os.path.join(d, "out", "silent.mp4"); subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", l, "-c", "copy", s], check=True); return s


def finish(src, out, off=0.0):
    """the same voice, music, sounds and captions as ours, on top of a silent film"""
    import assemble; from PIL import Image, ImageDraw, ImageFont
    F = json.load(open(os.path.join(B, "film.json"), encoding="utf-8")); G = assemble.captions(B, F); W, H = 1080, 1920; ca = {}
    def cap(g, age):
        k = min(1, .86 + age * .07); s = int(W * .098 * k); key = (g["t"], s)
        if key not in ca:
            f = ImageFont.truetype(assemble.FT, s)
            while f.getlength(g["t"]) > W * .86: s -= 2; f = ImageFont.truetype(assemble.FT, s)
            c = Image.new("RGBA", (W, int(W * .22)), (0, 0, 0, 0)); ImageDraw.Draw(c).text((W // 2, c.height // 2), g["t"], font=f, fill="white", anchor="mm", stroke_width=max(2, int(s * .10)), stroke_fill="#0c0a10"); ca[key] = c
        return ca[key]
    tmp = out[:-4] + "_part.mp4"; r = subprocess.Popen(["ffmpeg", "-v", "error", "-i", src, "-vf", "scale=%d:%d" % (W, H), "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], stdout=subprocess.PIPE)
    w = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", "%dx%d" % (W, H), "-r", str(FPS), "-i", "-", "-ss", str(off), "-i", os.path.join(B, "audio", "mix.wav"), "-c:v", "libx264", "-preset", "medium", "-crf", "17", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", tmp], stdin=subprocess.PIPE); n = 0
    while True:
        x = r.stdout.read(W * H * 3)
        if len(x) < W * H * 3: break
        t = off + n / FPS; g = next((g for g in G if g["s"] - .02 <= t < g["e"]), None)
        if g: im = Image.frombuffer("RGB", (W, H), x, "raw", "RGB", 0, 1).copy(); c = cap(g, int((t - g["s"]) * 24)); im.paste(c, (0, int(H * .69 - c.height / 2)), c); x = im.tobytes()
        w.stdin.write(x); n += 1
    w.stdin.close(); r.wait()
    if w.wait() or not n: raise RuntimeError("the video could not be written: " + out)
    os.replace(tmp, out)


def ours(out):
    import make; F = make.plan(STORY); d = os.path.join(B, "test" if TEST else "final")
    if TEST: make.A[:] = []; make.frames(F, STORY, d, "--pct", "100", "--spp", "32", "--mb", "--frames", "49-60"); n = len(glob.glob(os.path.join(d, "f????.png"))); say("   ours: %d test frames" % n); return
    make.A[:] = []; make.frames(F, STORY, d, "--pct", "100", "--spp", "32", "--mb", passes=8); import assemble; miss, n = assemble.run(B, d, out)
    if miss: raise RuntimeError("%d frames of ours are missing, start the .bat again" % miss)


def main():
    k = open(os.path.join(ROOT, "render.lock"), "w")
    try: msvcrt.locking(k.fileno(), msvcrt.LK_NBLCK, 1)
    except OSError: print("\n  The render is already running in another window. This one closes.\n"); return
    ctypes.windll.kernel32.SetThreadExecutionState(0x80000001)      # no sleep while this window is open
    ps = subprocess.run(["powershell", "-NoProfile", "-Command", "(Get-CimInstance Win32_Process -Filter \"Name='blender.exe'\" | ? {$_.CommandLine -match ' -b '} | Measure-Object).Count"], capture_output=True, text=True).stdout.strip()
    if ps not in ("", "0"): say("Another Blender render is using the graphics card. Wait until it is done, then start this again."); return
    if shutil.disk_usage(ROOT).free < 12e9: say("Less than 12 GB is free on the disk. Please make some room first."); return
    say("START", "(test)" if TEST else ""); sound(); N = ["1-cartoon-shorts-kit.mp4", "2-claude-animated-shorts.mp4", "3-our-pipeline.mp4"]; bad = []
    jobs = [("cartoon-shorts-kit", lambda o: finish(web("cartoon-shorts-kit", "winklore", "shorts/pink-house/index.tsx"), o, 2.0 if TEST else 0)), ("claude-animated-shorts", lambda o: finish(web("claude-animated-shorts", "mromi", "src/index.tsx"), o, 2.0 if TEST else 0)), ("our pipeline", ours)]
    for i, ((nm, fn), f) in enumerate(zip(jobs, N)):
        o = os.path.join(OUT, f); t = time.time()
        if not TEST and good(o): say("%d/3 %s is finished already" % (i + 1, nm)); continue
        say("%d/3 %s" % (i + 1, nm))
        try: fn(o); say("%d/3 %s is ready (%.0f minutes)" % (i + 1, nm, (time.time() - t) / 60))
        except (Exception, SystemExit) as e: bad.append(nm); say("%d/3 %s STOPPED: %s" % (i + 1, nm, e))
    P = [os.path.join(OUT, f) for f in N]
    if not TEST and all(map(good, P)):
        c = os.path.join(OUT, "4-side-by-side.mp4")
        if not good(c): say("side by side"); subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", P[0], "-i", P[1], "-i", P[2], "-filter_complex", "[0:v]fps=30,scale=640:1138[a];[1:v]fps=30,scale=640:1138[b];[2:v]fps=30,scale=640:1138[c];[a][b][c]hstack=3:shortest=1[v]", "-map", "[v]", "-map", "2:a", "-c:v", "libx264", "-crf", "19", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", c], check=True)
    say(("ALL DONE" if not bad else "NOT FINISHED: " + ", ".join(bad) + ". Double-click the .bat again, it carries on where it stopped.") + "  (%.0f minutes)" % ((time.time() - T0) / 60))
    if not bad and not TEST: os.startfile(OUT)
if __name__ == "__main__": main()
