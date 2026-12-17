"""tiny GLB reader (numpy only)"""
import json, struct, numpy as np
CT={5120:np.int8,5121:np.uint8,5122:np.int16,5123:np.uint16,5125:np.uint32,5126:np.float32}; NC={"SCALAR":1,"VEC2":2,"VEC3":3,"VEC4":4,"MAT4":16}
class Glb:
    def __init__(s,p):
        b=open(p,"rb").read(); n=struct.unpack("<I",b[12:16])[0]; s.j=json.loads(b[20:20+n]); s.b=b[20+n+8:]
    def acc(s,i):
        a=s.j["accessors"][i]; n=NC[a["type"]]; dt=CT[a["componentType"]]
        if "bufferView" not in a: return np.zeros((a["count"],n),np.float32)
        v=s.j["bufferViews"][a["bufferView"]]; o=v.get("byteOffset",0)+a.get("byteOffset",0); st=v.get("byteStride",0); sz=np.dtype(dt).itemsize*n
        if st and st!=sz: r=np.stack([np.frombuffer(s.b,dt,n,o+k*st) for k in range(a["count"])])
        else: r=np.frombuffer(s.b,dt,a["count"]*n,o).reshape(-1,n)
        if a.get("normalized"): r=r.astype(np.float32)/np.iinfo(dt).max
        return r
