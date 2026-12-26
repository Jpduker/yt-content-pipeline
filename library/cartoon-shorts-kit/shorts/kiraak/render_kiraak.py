"""Renders the Telugu films on this computer's graphics card and lays the finished sound under them.
  python render_kiraak.py te02 OUTDIR      one film (te02 ... te07), in pieces of 4 seconds: stop and start again whenever you like, finished pieces are kept
  python render_kiraak.py te02 OUTDIR --test     one second from each of three scenes, and how long the whole film will take
  python render_kiraak.py te05 OUTDIR --before   the same film with every look keyword switched off, and then both side by side (needs the finished film first)
A film with a line that is not recorded yet does not render. The first run on a new computer also installs the kit's libraries and downloads three free skies (CC0)."""
import os, sys, subprocess, time, shutil, json, hashlib
HERE = os.path.dirname(os.path.abspath(__file__)); KIT = os.path.abspath(os.path.join(HERE, "..", "..")); TEST = "--test" in sys.argv; BEFORE = "--before" in sys.argv; FILM, OUT = [a for a in sys.argv[1:] if not a.startswith("--")][:2]; OUT = os.path.abspath(OUT); DIR = os.path.join(HERE, FILM)
FPS = 30; DATA = json.load(open(os.path.join(DIR, "lines.json"), encoding="utf-8")); NF = round(DATA["T"] * FPS); CH = 120; WIN = os.name == "nt"; GL = os.environ.get("GL", "angle"); NAME = {"te02": "TE02-one-minute-v3", "te03": "TE03-1159-v3", "te04": "TE04-one-day-v3", "te05": "TE05-old-umbrella-v2", "te06": "TE06-last-bus", "te07": "TE07-retired-hero-v2", "te08": "TE08-kite", "te10": "TE10-honest-signal", "te13": "TE13-half-king"}[FILM]
KEYWORDS = "noise normal rough ao shadow sss mirror caustics rim fog bloom tone displace sdf trees mask foliage parallax cloth fracture clearcoat waves buoyancy foam depth flow ripples clouds smoke heat gi mblur particles lightning grade".split(); FULL = NAME
if BEFORE: NAME += "-before"
WORK = os.path.join(KIT, "out", "kiraak", FILM + ("-before" if BEFORE else "")); os.makedirs(WORK, exist_ok=True); os.makedirs(OUT, exist_ok=True); LOG = os.path.join(WORK, "render-log.txt"); os.chdir(KIT); T0 = time.time()
try: sys.stdout.reconfigure(encoding="utf-8", errors="replace")
except Exception: pass
def say(*x):
    s = "[%s] %s" % (time.strftime("%H:%M"), " ".join(map(str, x))); print(s, flush=True); open(LOG, "a", encoding="utf-8").write(s + "\n")
def stop(why): say("STOPPED:", why); sys.exit(1)
def good(p, n=None):
    if not os.path.exists(p) or os.path.getsize(p) < 5000: return False
    r = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v", "-count_packets", "-show_entries", "stream=nb_read_packets", "-of", "csv=p=0", p], capture_output=True, text=True); v = r.stdout.strip().strip(","); return r.returncode == 0 and v.isdigit() and (n is None or int(v) == n)
def run(cmd):
    p = subprocess.Popen(cmd, cwd=KIT, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, encoding="utf-8", errors="replace"); last = 0; tail = []
    for ln in p.stdout:
        ln = ln.rstrip()
        if not ln: continue
        tail = (tail + [ln])[-25:]
        if time.time() - last > 20: last = time.time(); print("      " + ln[-110:], flush=True)
    p.wait()
    with open(LOG, "a", encoding="utf-8") as fh: fh.write("\n".join(tail) + "\n")
    return p.returncode
def ready():
    if DATA["missing"]: stop("these voice lines are not recorded yet: " + ", ".join(DATA["missing"]))
    for tool in ("node", "npm", "ffmpeg", "ffprobe"):
        if not shutil.which(tool): stop("%s was not found on this computer." % tool)
    cli = os.path.join(KIT, "node_modules", "@remotion", "cli", "remotion-cli.js")
    if not os.path.exists(cli):
        say("First run: installing the kit's libraries (a few minutes, needs the internet)")
        if run([shutil.which("npm"), "install", "--no-audit", "--no-fund"]) or not os.path.exists(cli): stop("npm install did not work, see " + LOG)
    skies = [os.path.join(KIT, "public", "sky", n + "_2k.hdr") for n in ("kloppenheim_06_puresky", "rogland_moonlit_night", "spruit_sunrise")]; small = lambda p: not os.path.exists(p) or os.path.getsize(p) < 1_000_000
    if any(small(p) for p in skies) or not os.path.exists(os.path.join(KIT, "public", "tex", "rough_linen_col_1k.jpg")):
        say("First run: downloading the skies (20 MB)")
        run(["node", os.path.join("scripts", "fetch_assets.mjs")])
        if WIN and any(small(p) for p in skies): stop("the skies could not be downloaded, see " + LOG)
    for p in ("public/fonts/Ramabhadra-telugu.woff2", "public/tittu/cloud-5.png", "shorts/kiraak/%s/sound/film-sound.m4a" % FILM):
        if not os.path.exists(os.path.join(KIT, *p.split("/"))): stop("missing file: " + p)
    return cli
def stamp():
    """changes whenever a source file changes, so pieces of an older version are never mixed in"""
    h = hashlib.md5()
    for d in (HERE, os.path.join(KIT, "shorts", "tittu"), os.path.join(KIT, "kit"), os.path.join(KIT, "shorts", "pink-house")):
        for r, ds, fs in os.walk(d):
            ds[:] = sorted(x for x in ds if d != HERE or x == FILM)      # another film's words do not matter to this one
            for f in sorted(fs):
                if f.endswith((".ts", ".tsx", ".json")): h.update(open(os.path.join(r, f), "rb").read())
    return h.hexdigest()[:8]
def main():
    if WIN:
        import msvcrt, ctypes
        k = open(os.path.join(KIT, "out", "kiraak", "render.lock"), "w")      # one film at a time on the graphics card
        try: msvcrt.locking(k.fileno(), msvcrt.LK_NBLCK, 1)
        except OSError: print("\n  A film is already rendering in another window. This one closes.\n"); sys.exit(1)
        ctypes.windll.kernel32.SetThreadExecutionState(0x80000001)      # no sleep while this window is open
        ps = subprocess.run(["powershell", "-NoProfile", "-Command", "(Get-CimInstance Win32_Process | ? {($_.Name -eq 'blender.exe' -and $_.CommandLine -match ' -b ') -or ($_.Name -eq 'node.exe' -and $_.CommandLine -match 'remotion-cli')} | Measure-Object).Count"], capture_output=True, text=True).stdout.strip()
        if ps not in ("", "0"): stop("another render is using the graphics card. Wait until it is done, then start this again.")
        if shutil.disk_usage(KIT).free < 6e9: stop("less than 6 GB is free on the disk. Please make some room first.")
    o = os.path.join(OUT, NAME + ".mp4"); cli = ready(); props = os.path.join(WORK, "props.json"); json.dump({"qa": False, "captions": True, "off": KEYWORDS if BEFORE else []}, open(props, "w")); pd = os.path.join(WORK, "pieces-" + stamp()); os.makedirs(pd, exist_ok=True); R = [(20, 49), (NF // 2, NF // 2 + 29), (NF - 150, NF - 121)] if TEST else [(a, min(NF, a + CH) - 1) for a in range(0, NF, CH)]; P = []; done = 0; t1 = time.time(); took = []; say("START", "(test)" if TEST else "%d frames in %d pieces" % (NF, len(R)))
    for i, (a, b) in enumerate(R):
        p = os.path.join(pd, "%s%04d.mp4" % ("test" if TEST else "p", a)); P.append(p); had = good(p, b - a + 1)
        for go in range(4):
            t2 = time.time()
            if good(p, b - a + 1): break
            say("   piece %d of %d%s" % (i + 1, len(R), " (again, gently)" if go else ""))
            run(["node", cli, "render", "shorts/kiraak/index.tsx", FILM.upper(), p, "--frames=%d-%d" % (a, b), "--crf=15", "--gl=" + GL, "--concurrency=1", "--timeout=240000", "--muted", "--overwrite", "--props=" + props] + (["--browser-executable=" + os.environ["BROWSER"]] if os.environ.get("BROWSER") else []))
            if good(p, b - a + 1): took.append(time.time() - t2)
            else: time.sleep(10)
        else: stop("piece %d does not render, see %s" % (i + 1, LOG))
        if not had: done += 1; left = len(R) - i - 1; say("      done, about %d minutes to go" % round((time.time() - t1) / done * left / 60) if left else "      done")
    if TEST: [shutil.copy(p, os.path.join(OUT, "TEST-%d.mp4" % (i + 1))) for i, p in enumerate(P)]; [say("      30 frames took %d seconds" % x) for x in took]; say("The whole film will take at most about %.1f hours" % (sum(took) / len(took) / 30 * NF / 3600)) if took else None; say("The test works. TEST-1 to TEST-3 are in", OUT); return
    l = os.path.join(pd, "list.txt"); open(l, "w", encoding="utf-8").write("".join("file '%s'\n" % os.path.basename(p) for p in P)); o = os.path.join(OUT, NAME + ".mp4"); tmp = os.path.join(WORK, NAME + "-new.mp4")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", l, "-i", os.path.join(DIR, "sound", "film-sound.m4a"), "-map", "0:v", "-map", "1:a", "-c", "copy", "-t", "%.3f" % (NF / FPS), "-movflags", "+faststart", tmp], check=True)
    if not good(tmp, NF): stop("the finished film has the wrong length")
    shutil.move(tmp, o); say("ALL DONE in %d minutes:" % ((time.time() - T0) / 60), o)
    full = os.path.join(OUT, FULL + ".mp4")
    if BEFORE and good(full, NF):      # left = all keywords off, right = all on
        both = os.path.join(OUT, FULL + "-before-and-after.mp4")
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", o, "-i", full, "-filter_complex", "[0:v][1:v]hstack=inputs=2", "-map", "1:a", "-c:v", "libx264", "-crf", "18", "-pix_fmt", "yuv420p", "-c:a", "copy", "-movflags", "+faststart", both], check=True); say("Side by side:", both)
    if WIN and "--quiet" not in sys.argv: os.startfile(OUT)
if __name__ == "__main__": main()
