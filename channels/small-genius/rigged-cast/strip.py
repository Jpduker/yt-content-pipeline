"""python strip.py out.jpg shot t0 t1 [n]: a movement strip from kit 1"""
import sys, subprocess, os, glob; from PIL import Image, ImageDraw
H=os.path.dirname(os.path.abspath(__file__)); out=sys.argv[1]; rows=[]
for a in sys.argv[2:]:
    t0,t1,n=a.split(":"); n=int(n); fr=[round((float(t0)+(float(t1)-float(t0))*i/(n-1))*30) for i in range(n)]; rows.append(fr)
d=H+"/out/strip"; subprocess.run(["node","shorts/pink-cell/stills.mjs",d,"0.25",",".join(str(f) for r in rows for f in r)],cwd=H+"/../pipeline-compare/winklore",stdout=subprocess.DEVNULL)
w,h=240,427; im=Image.new("RGB",(w*max(map(len,rows)),h*len(rows)))
for y,r in enumerate(rows):
    for x,f in enumerate(r): q=Image.open(d+"/f%04d.png"%f).convert("RGB").resize((w,h)); ImageDraw.Draw(q).text((5,5),"%.2f"%(f/30),fill="yellow",stroke_width=2,stroke_fill="black"); im.paste(q,(x*w,y*h))
im.save(out,quality=88)
