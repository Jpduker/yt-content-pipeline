"""Renders the Telugu films listed in channels/telugu-ee-oorilo/shorts/queue.txt, one after the other, in one window.
  python film_queue.py
A line in queue.txt is: te13 2027-01-02-TE13-half-king      (film, episode folder). Lines can be added while the window is open.
A film that queue-log.txt calls finished is skipped (a third word on its line, for example v3, renders it again). When nothing is left the window waits for new lines, and closes itself after 12 hours without work."""
import os, sys, time, subprocess
HERE = os.path.dirname(os.path.abspath(__file__)); SHORTS = os.path.abspath(os.path.join(HERE, *[".."] * 4, "channels", "telugu-ee-oorilo", "shorts")); LIST = os.path.join(SHORTS, "queue.txt"); DONE = os.path.join(SHORTS, "queue-log.txt")
def say(s): s = time.strftime("[%H:%M] ") + s; print(s, flush=True); open(DONE, "a", encoding="utf-8").write(s + "\n")
def films():
    for ln in open(LIST, encoding="utf-8"):
        w = ln.split("#")[0].split()
        if len(w) in (2, 3) and os.path.isdir(os.path.join(SHORTS, w[1])): yield tuple(w)
ok = {tuple(l.split("finished ")[1].split()) for l in (open(DONE, encoding="utf-8") if os.path.exists(DONE) else []) if "finished " in l}; last = time.time(); tried = {}; told = False; say("the queue is open")
while time.time() - last < 12 * 3600:
    nxt = next((x for x in films() if tried.get(x, 0) < 2 and x not in ok), None)
    if not nxt:
        if not told: say("nothing left to render, waiting for new films. You can close this window."); told = True
        time.sleep(30); continue
    f, d = nxt[:2]; told = False; say("start " + f); r = subprocess.run([sys.executable, "-X", "utf8", os.path.join(HERE, "render_kiraak.py"), f, os.path.join(SHORTS, d, "final"), "--quiet"]).returncode; last = time.time()
    if r == 0: ok.add(nxt); say("finished " + " ".join(nxt))
    else: tried[nxt] = tried.get(nxt, 0) + 1; say("%s stopped (code %d)" % (f, r)); time.sleep(60)
say("the queue is closed")
