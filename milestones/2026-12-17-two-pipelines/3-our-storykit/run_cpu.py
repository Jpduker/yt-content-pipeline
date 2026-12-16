"""tiny test pictures on the processor (Cycles), so the graphics card stays free: python run_cpu.py story 12 8 30,200"""
import sys, os
st, pct, spp, fr = sys.argv[1:5]; sys.argv = ["make.py", "x"]; import make
s = os.path.join(make.STORIES, st); F = make.plan(s); ok, bad = make.blender(s, "--out", os.path.join(s, "build", "cpu"), "--cpu", "--pct", pct, "--spp", spp, "--frames", fr, log="cpu.log"); print("OK" if ok else "STOPPED", *bad, sep="\n")
