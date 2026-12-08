import base64, ctypes, io, json, sys
from pathlib import Path
from PIL import Image
ROOT = Path(__file__).resolve().parent
SPECS = json.loads((ROOT / "manifest.json").read_text(encoding="utf-8"))
OUT = ROOT / "out"
OUT.mkdir(exist_ok=True)
def export(record):
    n = int(record["number"])
    spec = SPECS[n-1]
    raw = base64.b64decode(record["png_base64"], validate=True)
    (OUT / ("raw-%02d.png" % n)).write_bytes(raw)
    image = Image.open(io.BytesIO(raw)).convert("RGB")
    size = (1080,1920) if spec["format"] == "9:16" else (1280,720)
    image = image.resize(size, Image.Resampling.LANCZOS)
    target = OUT / spec["filename"]
    image.save(target, "PNG", optimize=True)
    if target.stat().st_size >= 2000000:
        image.quantize(colors=256, method=Image.Quantize.MEDIANCUT).save(target,"PNG",optimize=True)
    assert target.stat().st_size < 2000000, str(target)
    print(json.dumps({"saved":n,"file":target.name,"size":size,"bytes":target.stat().st_size}),flush=True)
def main():
    if sys.platform == "win32":
        kernel = ctypes.windll.kernel32
        handle = kernel.GetStdHandle(-10)
        mode = ctypes.c_ulong()
        if kernel.GetConsoleMode(handle,ctypes.byref(mode)):
            kernel.SetConsoleMode(handle,mode.value & ~6)
    print("READY",flush=True)
    for line in sys.stdin:
        if not line.strip(): continue
        if line.strip() == "QUIT": break
        try: export(json.loads(line))
        except Exception as exc: print(json.dumps({"error":str(exc)}),flush=True)
if __name__ == "__main__": main()

