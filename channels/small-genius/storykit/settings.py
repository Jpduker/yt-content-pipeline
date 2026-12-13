"""Every path outside this folder, in one place. To change one on your own computer, put it in local.json next to this file,
for example {"BLENDER": "/Applications/Blender.app/Contents/MacOS/Blender"}. local.json stays on your computer."""
import os, sys, json
KIT = os.path.dirname(os.path.abspath(__file__)); STUDIO = os.path.abspath(os.path.join(KIT, "..", "..", "..")); HOME = os.path.expanduser("~"); WIN = os.name == "nt"
BLENDER = r"C:\Program Files\Blender Foundation\Blender 5.3\blender.exe" if WIN else "/Applications/Blender.app/Contents/MacOS/Blender"
VOICE = os.path.join(HOME, "Downloads", "robot-explainers", "engine")      # folder with tts.py (the Kokoro voice with word times)
VOICE_PYTHON = os.path.join(HOME, "Downloads", "robot-explainers", ".venv", *(("Scripts", "python.exe") if WIN else ("bin", "python")))
FONTS = os.path.join(STUDIO, "library", "fonts")
MUSIC = os.path.join(STUDIO, "library", "music", "yt-audio-library")
TEXTURES = os.path.join(KIT, "textures")      # Poly Haven, CC0; too heavy for git, "python make.py setup" fetches what is missing
SOUNDS = os.path.join(KIT, "sounds")          # Freesound, CC0 and CC BY; the recordings stay out of git, manifest.jsonl is in it
_l = os.path.join(KIT, "local.json")
if os.path.exists(_l): globals().update(json.load(open(_l, encoding="utf-8")))
SKY = "kloofendal_48d_partly_cloudy_puresky"
UA = {"User-Agent": "cartoon-short/1.0"}


def _get(url, p):
    import urllib.request
    os.makedirs(os.path.dirname(p), exist_ok=True); d = urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=120).read(); open(p + ".part", "wb").write(d); os.replace(p + ".part", p)


def report():
    """python make.py setup: fetch the missing free files, then say what is still missing"""
    import urllib.request, re
    api = lambda i: json.load(urllib.request.urlopen(urllib.request.Request("https://api.polyhaven.com/files/" + i, headers=UA), timeout=60)); bad = []
    for t in json.load(open(os.path.join(KIT, "library", "textures.json"))):
        need = [m for m in ("Diffuse", "nor_gl") if not os.path.exists(os.path.join(TEXTURES, t, m + ".jpg"))]
        if need:
            print("fetching texture", t, flush=True); j = api(t)
            for m in need: _get(j[m]["1k"]["jpg"]["url"], os.path.join(TEXTURES, t, m + ".jpg"))
    p = os.path.join(TEXTURES, "dl_hdri", SKY + "_2k.hdr")
    if not os.path.exists(p): print("fetching the sky", flush=True); _get(api(SKY)["hdri"]["2k"]["hdr"]["url"], p)
    use = {c["file"] for c in json.load(open(os.path.join(KIT, "library", "sfx.json"))).values()}
    for ln in open(os.path.join(SOUNDS, "manifest.jsonl"), encoding="utf-8"):
        r = json.loads(ln); f = r["file"].replace("\\", "/"); p = os.path.join(SOUNDS, f)
        if f in use and not os.path.exists(p):
            print("fetching sound", r["title"], flush=True); pg = urllib.request.urlopen(urllib.request.Request(r["page"], headers=UA), timeout=60).read().decode("utf-8", "replace"); m = re.search(r"https://cdn\.freesound\.org/previews/\d+/\d+_\d+-hq\.mp3", pg)
            if m: _get(m.group(0), p)
            else: bad.append("sound " + r["title"] + ": " + r["page"])
    for n, p in (("Blender 5.3", BLENDER), ("the voice", os.path.join(VOICE, "tts.py")), ("the voice's Python", VOICE_PYTHON), ("fonts", FONTS), ("music", MUSIC)):
        if not os.path.exists(p): bad.append("%s is not at %s (set it in local.json)" % (n, p))
    import shutil, glob
    if not glob.glob(os.path.join(MUSIC, "*", "*.mp3")): bad.append("no music recordings in %s (they are not in git, copy them by hand)" % MUSIC)
    if not shutil.which("ffmpeg"): bad.append("ffmpeg is not installed")
    print("everything is here" if not bad else "still missing:\n  - " + "\n  - ".join(bad))
