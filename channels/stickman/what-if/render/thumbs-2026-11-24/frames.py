import json,os,subprocess,time
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); root='..'
items=json.load(open('publish-2026-11-29.json')); out='thumbs-2026-11-24/frames'; t0=time.time()
def dur(p): return float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',p]).strip())
for n,i in enumerate(items,1):
    src=os.path.join(root,i['file'])
    if not os.path.exists(src) and i['file'].startswith('shorts'): print('MISSING',n); continue
    if not os.path.exists(src):  # long-form not rendered: use its cut-1 and cut-2
        d=os.path.dirname(src); srcs=[os.path.join(d,f) for f in ('%s-short-1-9x16.mp4'%i['file'].split('/')[0].split('-')[3],'%s-short-2-9x16.mp4'%i['file'].split('/')[0].split('-')[3])]
        srcs=[s for s in srcs if os.path.exists(s)]
        if not srcs: print('MISSING',n); continue
    else: srcs=[src]
    fr=[]
    for s in srcs:
        D=dur(s); story=D-5.2 if '9x16' in s else D-8
        for f in ((0.12,0.45,0.8) if len(srcs)==1 else (0.3,0.75)): fr.append((s,max(0.5,story*f)))
    for k,(s,t) in enumerate(fr):
        o='%s/%02d-%d.jpg'%(out,n,k)
        if os.path.exists(o): continue
        if time.time()-t0>150: print('MORE'); raise SystemExit
        subprocess.run(['ffmpeg','-v','error','-ss','%.2f'%t,'-i',s,'-frames:v','1','-vf','scale=640:-2','-q:v','4','-y',o])
    print('ok',n)
print('DONE')
