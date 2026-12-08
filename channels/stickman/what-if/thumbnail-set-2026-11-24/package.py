import hashlib, json, shutil, zipfile
from pathlib import Path
from PIL import Image
ROOT=Path(__file__).resolve().parent
OUT=ROOT/"out"
SPECS=json.loads((ROOT/"manifest.json").read_text(encoding="utf-8-sig"))
assert len(SPECS)==35 and len({s["filename"] for s in SPECS})==35
def validate(spec):
    path=OUT/spec["filename"]
    assert path.is_file(),"Missing "+path.name
    with Image.open(path) as im:
        expected=(1080,1920) if spec["format"]=="9:16" else (1280,720)
        assert im.format=="PNG" and im.size==expected,path.name
        im.verify()
    assert path.stat().st_size<2000000,path.name
    return path
paths=[validate(s) for s in SPECS]
# A compact delivery archive; retain full RGB exports locally.
palette_exports=[]
budget=45000000
total=sum(p.stat().st_size for p in paths)
for path in sorted(paths,key=lambda p:p.stat().st_size,reverse=True):
    if total<=budget: break
    with Image.open(path) as im:
        if im.mode=="P": continue
        indexed=im.convert("RGB").quantize(colors=256,method=Image.Quantize.MEDIANCUT)
    candidate=OUT/("compact-"+path.name)
    indexed.save(candidate,"PNG",optimize=True)
    old_size=path.stat().st_size
    new_size=candidate.stat().st_size
    if new_size<old_size*0.8:
        masters=OUT/"rgb-masters"
        masters.mkdir(exist_ok=True)
        backup=masters/path.name
        if not backup.exists(): shutil.copy2(path,backup)
        candidate.replace(path)
        total-=old_size-new_size
        palette_exports.append(path.name)
    else: candidate.unlink()
paths=[validate(s) for s in SPECS]
target=OUT/"bti-thumbs-2026-11-24.zip"
with zipfile.ZipFile(target,"w",zipfile.ZIP_DEFLATED,compresslevel=6) as z:
    for path in paths: z.write(path,path.name)
with zipfile.ZipFile(target) as z:
    assert z.namelist()==[s["filename"] for s in SPECS]
    assert all("/" not in name and "\\" not in name for name in z.namelist())
    assert z.testzip() is None
report={"file":str(target),"count":len(paths),"bytes":target.stat().st_size,
        "sha256":hashlib.sha256(target.read_bytes()).hexdigest(),
        "palette_exports":palette_exports,
        "files":[{"filename":s["filename"],"format":s["format"],"headline":s["headline"],
                  "bytes":p.stat().st_size,"sha256":hashlib.sha256(p.read_bytes()).hexdigest()}
                 for s,p in zip(SPECS,paths)]}
(ROOT/"delivery-report.json").write_text(json.dumps(report,indent=2),encoding="utf-8")
print(json.dumps({k:report[k] for k in ("file","count","bytes","sha256","palette_exports")}))

