import json,os,shutil,time,sys
base=os.path.dirname(os.path.abspath(__file__)); root=os.path.dirname(os.path.dirname(base))
items=json.load(open(os.path.join(root,'render','publish-2026-11-29.json')))
t0=time.time()
for n,i in enumerate(items,1):
    src=os.path.join(root,i['file'])
    dst=os.path.join(base,'%02d-%s'%(n,os.path.basename(i['file'])))
    if not os.path.exists(src): print('MISSING',n,i['file']); continue
    if os.path.exists(dst) and os.path.getsize(dst)==os.path.getsize(src): continue
    if time.time()-t0>140: print('MORE'); sys.exit()
    shutil.copyfile(src,dst+'.part'); os.rename(dst+'.part',dst); print('ok',n)
print('DONE')
