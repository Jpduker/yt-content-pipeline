"""Keeps the laptop awake, waits until version 3 is delivered, then starts RENDER-NEWYEAR-v3.bat once. Close the window to cancel."""
import ctypes, os, subprocess, sys, time
here = os.path.dirname(os.path.abspath(__file__))
go, bat = os.path.join(here, "GO-v3.txt"), os.path.join(here, "RENDER-NEWYEAR-v3.bat")
if os.name == "nt":
    ctypes.windll.kernel32.SetThreadExecutionState(0x80000001)
print("\n  Waiting for version 3 of the New Year stories. The render starts by itself.")
print("  Keep the charger plugged in and the lid open. Close this window to cancel.\n", flush=True)
t0, last = time.time(), 0
while not (os.path.exists(go) and os.path.exists(bat)):
    if time.time() - t0 > 10 * 3600:
        sys.exit("  Nothing arrived in 10 hours, stopping.")
    if time.time() - last > 60:
        open(os.path.join(here, "wait-v3.log"), "w").write("waiting " + time.strftime("%Y-%m-%d %H:%M:%S"))
        last = time.time()
    time.sleep(5)
open(os.path.join(here, "wait-v3.log"), "w").write("started " + time.strftime("%Y-%m-%d %H:%M:%S"))
subprocess.call(["cmd", "/c", bat], cwd=here)
