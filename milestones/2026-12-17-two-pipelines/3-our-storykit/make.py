"""One story file in, one finished Short out.
  python make.py new    my-story            a folder with a small working story.yaml to change
  python make.py check  my-story            voice, timing, every mistake in plain words, and a look through the camera
  python make.py stills my-story            one picture per camera checkpoint + a contact sheet
  python make.py draft  my-story            the whole film, small and quick, with sound and captions
  python make.py final  my-story            1080x1920 with motion blur; run it again after a restart and it carries on
  python make.py sound  name "search words"   fetch a free Freesound recording (CC0 / CC BY) and give it a name
  python make.py list                       every name a story can use (moods, poses, shots, things, sounds, music, signs)
options: --frames 1-200   --redo (throw the old frames away)"""
import sys, os, json, subprocess, shutil, glob, time
KIT = os.path.dirname(os.path.abspath(__file__)); ENG = os.path.join(KIT, "engine"); STORIES = os.path.join(KIT, "stories"); sys.path.insert(0, KIT); sys.path.insert(0, ENG); sys.path.insert(0, os.path.join(ENG, "chars")); import settings
try: sys.stdout.reconfigure(encoding="utf-8", errors="replace")
except Exception: pass
A = sys.argv[1:]; opt = lambda k, d=None: A[A.index(k) + 1] if k in A else d
BLENDER = settings.BLENDER
def say(*x, **k): print(*x, flush=True, **k)


def blender(story, *args, log="film.log", quiet=False):
    """Blender with its own private user folder, so it can never touch the real one"""
    env = dict(os.environ, BLENDER_USER_RESOURCES=os.path.join(KIT, ".blender_user"), STORY_BUILD=os.path.join(story, "build")); lp = os.path.join(story, "build", log)
    with open(lp, "a", encoding="utf-8") as fh:
        p = subprocess.Popen([BLENDER, "-b", "-y", "--factory-startup", "-P", os.path.join(ENG, "film.py"), "--", story, *args], stdout=subprocess.PIPE, stderr=subprocess.STDOUT, env=env, text=True, encoding="utf-8", errors="replace"); bad = []; done = False
        for ln in p.stdout:
            fh.write(ln)
            if ln.startswith("[film"): done = done or "DONE" in ln or "CHECK done" in ln; None if quiet and "frame " in ln else say(" ", ln.rstrip())
            elif "Error" in ln or "Traceback" in ln or 'File "' in ln: bad.append(ln.rstrip())
        p.wait()
    return done, bad[-8:]


def plan(story):
    os.environ["STORY_BUILD"] = os.path.join(story, "build"); import plan as P; pl = P.Plan(story); F = pl.run()
    for w in pl.warn: say("  note:", w)
    if not F: say("\n%d thing%s to fix in story.yaml:" % (len(pl.err), "" if len(pl.err) == 1 else "s")); [say("  -", e) for e in pl.err]; sys.exit(1)
    say("  %s: %.1f seconds, %d frames, %d people, %d camera checkpoints, %d sounds" % (F["title"], F["nf"] / 24, F["nf"], len(F["people"]), len(F["camera"]), len(F["sound"]["cues"])))
    if "--times" in A: [say("   %s  %.2f - %.2f  %s" % (l["id"], l["s"], l["e"], l["text"])) for l in pl.J["lines"]]
    # paint the parts of everybody whose clothes are new or changed
    import cast, hashlib; b = os.path.join(story, "build"); mine = json.load(open(os.path.join(b, "cast.json"))); cast.ROLES.update(mine); todo = []
    for r in sorted({p["role"] for p in F["people"].values()}):
        sp = mine.get(r) or (cast.folk(int(r[1:])) if r[0] == "p" else None); h = hashlib.md5(json.dumps(sp, sort_keys=True, default=str).encode()).hexdigest(); q = os.path.join(b, "parts", r, "look.txt")
        if not os.path.exists(q) or open(q).read() != h: shutil.rmtree(os.path.join(b, "faces", r), ignore_errors=True); todo.append((r, h, q))
    if todo:
        say("  painting", len(todo), "people"); subprocess.run([sys.executable, "-I", os.path.join(ENG, "rig", "toonparts.py"), "parts", *[r for r, _, _ in todo]], check=True, stdout=subprocess.DEVNULL, env=dict(os.environ))
        for r, h, q in todo: open(q, "w").write(h)
    return F


def look(story):
    """Blender's own check: is anybody hidden, out of the picture, is the camera in a wall"""
    ok, bad = blender(story, "--check", log="check.log", quiet=True)
    if not ok: say("the check stopped:", *bad, sep="\n  "); sys.exit(1)
    rep = json.load(open(os.path.join(story, "build", "check.json"))); [say("  look:", r) for r in rep]; say("  camera check:", "nothing wrong found" if not rep else "%d things to look at" % len(rep)); return rep


def frames(F, story, d, *args, passes=5):
    """render until every frame is there; frames cut off by a crash or a restart are found and made again"""
    from PIL import Image
    if "--redo" in A and os.path.isdir(d): shutil.rmtree(d)
    os.makedirs(d, exist_ok=True); want = None; last = -1
    for i in range(passes):
        for q in glob.glob(os.path.join(d, "*_sub.png")): os.remove(q)
        for q in glob.glob(os.path.join(d, "f????.png")):
            try: Image.open(q).load()
            except Exception: os.remove(q); say("  a half-written frame was removed:", os.path.basename(q))
        ok, bad = blender(story, "--out", d, *args)
        if ok: return
        n = len(glob.glob(os.path.join(d, "f????.png"))); say("  the render stopped with %d frames done" % n, *bad, sep="\n    ")
        if n == last: say("it stops at the same place every time; see build/film.log"); sys.exit(1)
        last = n
    sys.exit(1)


def sheet(files, out, w=270, cols=6, labels=None):
    from PIL import Image, ImageDraw
    h = w * 16 // 9; rows = (len(files) + cols - 1) // cols; im = Image.new("RGB", (cols * w, rows * h), "#111")
    for i, f in enumerate(files): im.paste(Image.open(f).convert("RGB").resize((w, h)), (i % cols * w, i // cols * h)); ImageDraw.Draw(im).text((i % cols * w + 6, i // cols * h + 4), labels[i] if labels else "", fill="white", stroke_width=2, stroke_fill="black")
    im.save(out, quality=90)


def sound(story):
    import mix; l, p, msg = mix.run(os.path.join(story, "build")); say("  sound: %.1f LUFS, peak %.1f dB" % (l, p)); [say("  note:", m) for m in msg[:6]]


def credits(F, story):
    KL = os.path.join(settings.SOUNDS, "manifest.jsonl"); M = {}
    for ln in open(KL, encoding="utf-8"): r = json.loads(ln); M[r["id"]] = r
    out = ["# Credits: " + F["title"], "", "Voice: Kokoro (Apache 2.0), made on this computer. Pictures: our own, rendered in Blender. Textures and sky: Poly Haven (CC0).", ""]; m = F["sound"]["music"]
    if m: out.append("Music: %s, YouTube Audio Library" % os.path.basename(m["file"])[:-4])
    for f in sorted({c["file"] for c in F["sound"]["cues"]}): r = M.get(os.path.basename(f).split("_")[0]); out.append("Sound: \"%s\" by %s, %s, %s" % (r["title"], r["user"], r["licence"], r["page"]) if r else "Sound: " + f)
    open(os.path.join(story, "final", "CREDITS.md"), "w", encoding="utf-8").write("\n".join(out) + "\n")


def main():
    if not A or A[0] in ("-h", "--help", "help"): say(__doc__); return
    c = A[0]
    if c == "list":
        import plan as P, cast
        for t, x in (("moods", P.MOODS), ("poses", P.POSES), ("camera shots", P.SHOTS), ("things in hand", P.PROPS), ("things in the world", P.KINDS), ("effects", P.FX), ("light", P.TIMES), ("wind", P.WIND), ("hair styles", cast.HAIR), ("library people", list(cast.ROLES) + ["folk1 .. folk999"]), ("sounds", json.load(open(os.path.join(KIT, "library", "sfx.json")))), ("library signs", [f[:-4] for f in os.listdir(os.path.join(KIT, "library", "signs"))]), ("music", [os.path.basename(f)[:-4] for f in glob.glob(os.path.join(settings.MUSIC, "*", "*.mp3"))])): say("%s:\n   %s" % (t.upper(), ", ".join(map(str, x))))
        return
    if c == "setup": settings.report(); return
    if c == "sound":
        n, q = A[1], A[2]; lib = settings.SOUNDS; mf = os.path.join(lib, "manifest.jsonl"); n0 = len(open(mf, encoding="utf-8").readlines()); subprocess.run([sys.executable, "-I", os.path.join(lib, "fetch_freesound.py"), "kit", "1", q], check=True, cwd=lib); new = [json.loads(x) for x in open(mf, encoding="utf-8").readlines()[n0:]]
        if not new: say("nothing free was found for", repr(q)); return
        p = os.path.join(KIT, "library", "sfx.json"); L = json.load(open(p)); L[n] = dict(file=new[0]["file"].replace("\\", "/"), st=0, len=float(opt("--len", 1.5)), db=-16, fade=[.01, .15]); json.dump(L, open(p, "w"), indent=1); say("'%s' is now: %s (%s)" % (n, new[0]["title"], new[0]["licence"])); return
    if len(A) < 2: say("which story? for example: python make.py %s my-story" % c); return
    story = os.path.join(STORIES, A[1])
    if c == "new":
        if os.path.exists(story): say("that story exists already:", story); return
        os.makedirs(story); shutil.copy(os.path.join(KIT, "templates", "story.yaml"), story); say("made", os.path.join(story, "story.yaml")); return
    if not os.path.exists(os.path.join(story, "story.yaml")): say("no story.yaml in", story); sys.exit(1)
    t = time.time(); b = os.path.join(story, "build"); say("1. story"); F = plan(story)
    if c == "check": say("2. camera"); look(story)
    elif c == "stills":
        fr = sorted({min(F["nf"], k["f"] + (3 if k["cut"] else 0)) for k in F["camera"]}); fr = fr if not opt("--frames") else None; arg = opt("--frames") or ",".join(map(str, fr)); d = os.path.join(b, "stills"); say("2. pictures"); frames(F, story, d, "--pct", opt("--pct", "50"), "--spp", "24", "--frames", arg)
        fs = [os.path.join(d, "f%04d.png" % f) for f in (fr or [int(x) for x in arg.split(",") if "-" not in x])]; sheet(fs, os.path.join(b, "stills.jpg"), labels=["%.1f s" % ((int(os.path.basename(f)[1:5]) - 1) / 24) for f in fs]); say("   look at", os.path.join(b, "stills.jpg"))
    elif c in ("draft", "final"):
        fin = c == "final"; d = os.path.join(b, c); say("2. sound"); sound(story); say("3. frames"); frames(F, story, d, *(["--pct", "100", "--spp", "32", "--mb"] if fin else ["--pct", "33", "--spp", "8", "--step", "2"]), *(["--frames", opt("--frames")] if opt("--frames") else []))
        say("4. video"); import assemble; os.makedirs(os.path.join(story, "final"), exist_ok=True); slug = os.path.basename(story); out = os.path.join(story, "final", slug + ".mp4") if fin else os.path.join(b, "draft.mp4"); miss, n = assemble.run(b, d, out, *((1080, 1, 17) if fin else (540, 2, 23, "veryfast")))
        if fin: subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", out, "-vf", "scale=720:1280:flags=lanczos", "-c:v", "libx264", "-preset", "slow", "-crf", "23", "-pix_fmt", "yuv420p", "-c:a", "copy", "-movflags", "+faststart", out[:-4] + "-share.mp4"], check=True); credits(F, story)
        say("   %s  (%d captions, %d missing frames, %.0f minutes)" % (out, n, miss, (time.time() - t) / 60))
    else: say("unknown command", c); say(__doc__)


if __name__ == "__main__": main()
