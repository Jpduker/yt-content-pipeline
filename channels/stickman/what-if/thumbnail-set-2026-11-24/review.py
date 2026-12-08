import json, math
from pathlib import Path
from PIL import Image, ImageDraw
ROOT=Path(__file__).resolve().parent
OUT=ROOT/"out"
specs=json.loads((ROOT/"manifest.json").read_text(encoding="utf-8-sig"))
portraits=[s for s in specs if s["format"]=="9:16"]
landscapes=[s for s in specs if s["format"]=="16:9"]
def sheet(items,name,cols,cell):
    width,height=cell
    canvas=Image.new("RGB",(cols*width,math.ceil(len(items)/cols)*(height+28)),(22,15,30))
    draw=ImageDraw.Draw(canvas)
    for i,s in enumerate(items):
        with Image.open(OUT/s["filename"]) as im:
            image=im.convert("RGB")
            image.thumbnail(cell,Image.Resampling.LANCZOS)
        x=(i%cols)*width+(width-image.width)//2
        y=(i//cols)*(height+28)
        canvas.paste(image,(x,y))
        draw.text(((i%cols)*width+6,y+height+5),s["filename"][:2],fill="white")
    canvas.save(OUT/name,"PNG")
sheet(portraits[:14],"qa-portraits-1.png",7,(240,427))
sheet(portraits[14:],"qa-portraits-2.png",7,(240,427))
sheet(landscapes,"qa-landscapes.png",2,(640,360))
print("QA sheets created")

