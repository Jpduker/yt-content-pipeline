"""story.yaml -> build/film.json (everything in frames), build/cast.json, build/signs/*.png, build/audio/vo.wav.
Runs outside Blender. Every mistake it can find is listed at once, in plain words, before anything slow starts.
Time words a story can use anywhere: start, end, 12.5 (seconds), l03 (line starts), l03.end, l03@word (that word starts), any of them + or - seconds."""
import sys, os, re, json, math, hashlib, difflib
HERE = os.path.dirname(os.path.abspath(__file__)); KIT = os.path.dirname(HERE); WORK = os.path.abspath(os.path.join(KIT, "..", ".."))
sys.path.insert(0, KIT); import settings; TTS = settings.VOICE
TTS_PY = settings.VOICE_PYTHON
FPS = 24
MOODS = "neutral happy grin smug laugh angry shout shock worried sad sleepy sly".split()
POSES = "idle arms_up hips point_left point_right point_up wave cheer talk shrug think facepalm slump hold work crossed run_panic nod shake jump".split()
SHOTS = "close medium wide full low high crane aerial top window".split()
PROPS = "placard mug phone clipboard balloon shovel book broom letter pot lantern".split()
FX = "leaves snow rain confetti dust sparks smoke fireflies birds petals shake".split()
WIND = {"still": 0.0, "calm": .5, "breeze": 1.0, "windy": 1.9, "gale": 3.0}
TIMES = {"night": (1, 0, -118, 44), "dawn": (0, 1, -60, 34), "morning": (0, .15, -60, 32), "day": (0, 0, -128, 42), "evening": (0, .55, -150, 24), "dusk": (.35, .9, -158, 10)}
import looks; TIMES.update(looks.TIMES)
KINDS = "house tower tree lamp bench hydrant cone mailbox post billboard road area fence fountain statue planter flag bunting stall crate stones box hill rock trail casa jetty pole barrel pots plant qlamp laundry campanile".split()
KEYS = {"story": "title voice speed names script world season light wind signs cast crowd act cars camera fx sfx music captions tail extras fps".split(),
        "line": "id say gap voice speed by shout".split(), "world": "base ground hills skyline seed things centre tuft_r tufts quay land".split(),
        "cast": "look from height at hold drives on facing mood ground".split(), "crowd": "n along spacing speed at box height look seed on hold mood pose jitter spread".split(),
        "act": "at who mood pose look walk over place hold jump face hop ground".split(), "cars": "style color taxi path at over speed on driver still park steer".split(),
        "camera": "at see shot from dist up lens cut aim shift over offset".split(), "fx": "at is for near where amount size".split(), "sfx": "at play db from len fade pan soft".split()}


class Plan:
    def __init__(self, folder):
        import yaml
        self.dir = folder; self.b = os.path.join(folder, "build"); self.err = []; self.warn = []; p = os.path.join(folder, "story.yaml")
        class Loader(yaml.SafeLoader): pass      # on / no / yes stay words (YAML would turn them into true and false)
        Loader.yaml_implicit_resolvers = {k: [(t, r) for t, r in v if t != "tag:yaml.org,2002:bool"] for k, v in yaml.SafeLoader.yaml_implicit_resolvers.items()}
        Loader.add_implicit_resolver("tag:yaml.org,2002:bool", re.compile(r"^(?:true|false)$"), list("tf"))
        try: self.s = yaml.load(open(p, encoding="utf-8"), Loader)
        except yaml.YAMLError as e: raise SystemExit("story.yaml cannot be read: %s" % e)
        for d in ("audio", "signs", "parts", "faces"): os.makedirs(os.path.join(self.b, d), exist_ok=True)
    def E(self, *x): self.err.append(" ".join(str(v) for v in x))
    def W(self, *x): self.warn.append(" ".join(str(v) for v in x))
    def near(self, w, opts): m = difflib.get_close_matches(str(w), [str(o) for o in opts], 1); return " (did you mean '%s'?)" % m[0] if m else " (choose from: %s)" % ", ".join(sorted(str(o) for o in opts)[:30])
    def keys(self, d, kind, where):
        if not isinstance(d, dict): self.E(where, "must be a list of 'name: value' pairs"); return False
        for k in d:
            if k not in KEYS[kind]: self.E("%s: unknown word '%s'%s" % (where, k, self.near(k, KEYS[kind])))
        return True
    def pick(self, v, opts, where):
        if v not in opts: self.E("%s: '%s' is not known%s" % (where, v, self.near(v, opts))); return False
        return True

    # -------------------------------------------------------------- voice
    def voice(self):
        import numpy as np
        L = self.s.get("script") or []; ids = []
        for i, l in enumerate(L):
            if self.keys(l, "line", "script line %d" % (i + 1)):
                l.setdefault("id", "l%02d" % (i + 1)); ids.append(l["id"])
                if not str(l.get("say", "")).strip(): self.E("script %s has nothing to say" % l["id"])
        if len(set(ids)) != len(ids): self.E("two script lines share one id")
        if not L: self.E("the story has no script")
        if self.err: return False
        sig = hashlib.md5(json.dumps([L, self.s.get("voice"), self.s.get("speed"), self.s.get("tail")] + ([self.s["names"]] if self.s.get("names") else []), sort_keys=True).encode()).hexdigest(); vl = os.path.join(self.b, "audio", "vo_lines.json")
        if os.path.exists(vl) and os.path.exists(os.path.join(self.b, "audio", "vo.wav")):
            J = json.load(open(vl))
            if J.get("sig") == sig: self.J = J; self.words = json.load(open(os.path.join(self.b, "audio", "vo_words.json"))); return True
        import soundfile as sf, subprocess; q = os.path.join(self.b, "audio", "_say"); nm_ = self.s.get("names") or {}; spoken = lambda x: re.sub("|".join(map(re.escape, nm_)), lambda m: "[%s](/%s/)" % (m[0], nm_[m[0]]), x) if nm_ else x      # names the voice does not know, written in sounds
        json.dump([dict(text=spoken(l["say"]), voice=l.get("voice", self.s.get("voice", "am_michael")), speed=float(l.get("speed", self.s.get("speed", 1.15)))) for l in L], open(q + "_in.json", "w", encoding="utf-8"))
        print("  recording the voice", flush=True); r = subprocess.run([TTS_PY, "-X", "utf8", os.path.join(HERE, "say.py"), q + "_in.json", q, TTS], capture_output=True, text=True, encoding="utf-8", errors="replace")
        if r.returncode: raise SystemExit("the voice stopped:\n" + r.stderr[-900:])
        O = json.load(open(q + ".json"))
        if "bad" in O: [self.E("no voice called '%s'%s" % (v, self.near(v, O["voices"]))) for v in O["bad"]]; return False
        Z = np.load(q + ".npz"); SR = O["sr"]; buf = []; t = 0.0; words = []; lines = []
        for li, l in enumerate(L):
            a, w = Z["a%d" % li], O["words"][li]; n = len(re.findall(r"[A-Za-z0-9][\w'’-]*", l["say"]))
            if len(w) != n: self.W("%s: the voice gave %d words for %d written ones, listen to this line" % (l["id"], len(w), n))
            e = np.abs(a) > 0.004; i0 = max(0, int(np.argmax(e)) - 480); i1 = min(len(a), len(a) - int(np.argmax(e[::-1])) + 1400); a = a[i0:i1].astype(np.float32); r = float(np.sqrt((a[np.abs(a) > .01] ** 2).mean())); a = a * (.12 / r)      # every voice equally loud
            for x in w: words.append(dict(w=x["w"], s=round(t + x["s"] - i0 / SR, 3), e=round(t + x["e"] - i0 / SR, 3), line=l["id"]))
            g = float(l.get("gap", .25)); lines.append(dict(id=l["id"], text=l["say"], s=round(t, 3), e=round(t + len(a) / SR, 3))); buf += [a, np.zeros(int(g * SR), np.float32)]; t += len(a) / SR + int(g * SR) / SR
        if self.err: return False
        buf.append(np.zeros(int(float(self.s.get("tail", 1.0)) * SR), np.float32)); A = np.concatenate(buf); A *= 0.89 / np.abs(A).max(); sf.write(os.path.join(self.b, "audio", "vo.wav"), A, SR)
        self.J = dict(sig=sig, T=len(A) / SR, lines=lines); self.words = words; json.dump(words, open(os.path.join(self.b, "audio", "vo_words.json"), "w"), indent=0); json.dump(self.J, open(vl, "w"), indent=1); return True

    # -------------------------------------------------------------- time
    def sec(self, w, where=""):
        if isinstance(w, (int, float)) and not isinstance(w, bool): return float(w)
        m = re.fullmatch(r"\s*([A-Za-z]\w*)(\.end)?(?:@([^+\s]+?))?\s*(?:([+-])\s*([\d.]+))?\s*", str(w)); off = 0.0
        if not m: self.E("%s: cannot read the time '%s'. Use start, end, 12.5, l03, l03.end, l03@word, with + or - seconds" % (where, w)); return 0.0
        n, en, wd, sg, o = m.groups(); off = float(o) * (1 if sg == "+" else -1) if o else 0.0
        if n == "start": return max(0.0, off)
        if n == "end": return self.J["T"] + off
        l = next((l for l in self.J["lines"] if l["id"] == n), None)
        if not l: self.E("%s: there is no line '%s'%s" % (where, n, self.near(n, [l["id"] for l in self.J["lines"]]))); return 0.0
        t = l["e"] if en else l["s"]
        if wd:
            cl = lambda x: re.sub(r"[^a-z0-9]", "", x.lower()); ws = [x for x in self.words if x["line"] == n]; h = [x for x in ws if cl(x["w"]) == cl(wd)]
            if not h: self.E("%s: line %s never says '%s'. It says: %s" % (where, n, wd, " ".join(x["w"] for x in ws))); return t
            t = h[0]["e"] if en else h[0]["s"]
        return max(0.0, t + off)
    def fr(self, w, where=""): return int(round(self.sec(w, where) * FPS)) + 1
    def on(self, v, where):
        if v is None: return [[1, self.NF]]
        v = v if isinstance(v[0], list) else [v]; return [[self.fr(a, where), self.fr(b, where)] for a, b in v]
    def xy(self, p, where, n=2):
        if isinstance(p, str):      # the name of a thing: stand in front of it
            if p in self.things: d = self.things[p]; q = d.get("at") or (d["pts"][0] if "pts" in d else d["box"][:2]); return [q[0], q[1] - (1.0 if d["kind"] == "house" and d.get("face", "s") == "s" else 0)]
            self.E("%s: no thing called '%s'%s" % (where, p, self.near(p, self.things))); return [0, 0]
        if not (isinstance(p, (list, tuple)) and len(p) >= n and all(isinstance(x, (int, float)) for x in p)): self.E("%s: a place is [x, y] in metres, not %s" % (where, p)); return [0, 0]
        return [float(x) for x in p]

    # -------------------------------------------------------------- everything else
    def world(self):
        w = dict(self.s.get("world") or {}); self.keys(w, "world", "world"); self.pick(w.setdefault("base", "open"), ("open", "town", "harbor"), "world base"); self.pick(w.setdefault("ground", "grass"), "grass sand dirt snow paving cobble asphalt".split(), "world ground"); self.things = {}; T = []
        for i, d in enumerate(w.get("things") or []):
            d = dict(d); nm = "thing %d (%s)" % (i + 1, d.get("id", d.get("kind", "?")))
            if not self.pick(d.get("kind"), KINDS, nm): continue
            need = "pts" if d["kind"] in ("road", "trail", "fence", "bunting", "laundry") else "box" if d["kind"] == "area" else None if "scatter" in d else "at"
            if need and need not in d: self.E("%s needs '%s'" % (nm, need)); continue
            if need == "pts": d["pts"] = [self.xy(p, nm) for p in d["pts"]]
            if need == "at": d["at"] = self.xy(d["at"], nm)
            if d.get("sign"): d["sign_img"] = d.pop("sign"); self.signs_used.add(d["sign_img"])
            elif d["kind"] in ("billboard", "post"): self.E("%s needs a 'sign'" % nm)
            for k in ("show", "hide"):
                if k in d: d[k] = self.fr(d[k], nm)
            for k in ("wear", "pave"):
                if k in d:
                    q = d[k]; q = q if isinstance(q, dict) else {"at": q[0], "to": q[1]}; d[k] = dict(f=self.fr(q["at"], nm), f1=self.fr(q["to"], nm))
            for q in d.get("moves") or []: q["f"] = self.fr(q.pop("at"), nm)
            if "id" in d: self.things[d["id"]] = d
            T.append(d)
        w["things"] = T; return w
    def signs(self):
        sys.path.insert(0, HERE); import signs as SG; out = os.path.join(self.b, "signs"); mine = self.s.get("signs") or {}
        for n, d in mine.items():
            try: SG.make(out, n, d)
            except Exception as e: self.E("sign '%s' could not be painted: %s" % (n, e))
        for n in self.signs_used:
            if not any(os.path.exists(os.path.join(p, n + ".png")) for p in (out, os.path.join(KIT, "library", "signs"))): self.E("no sign called '%s'%s" % (n, self.near(n, list(mine) + [f[:-4] for f in os.listdir(os.path.join(KIT, "library", "signs"))])))
    def look(self, nm, d):
        """a person's clothes: 'from' a library role, changed by 'look'"""
        import cast; base = {}
        if d.get("from"):
            r = str(d["from"])
            if r in cast.ROLES: base = dict(cast.ROLES[r])
            elif re.fullmatch(r"folk\d+", r): base = cast.folk(int(r[4:]))
            else: self.E("cast %s: no library person '%s'%s" % (nm, r, self.near(r, list(cast.ROLES) + ["folk1"])))
        sp = dict(base or dict(shirt="#f2ead6", base="#2c3350", hair="#2a2024")); lk = dict(d.get("look") or {}); st = lk.pop("hair_style", None)
        if st and self.pick(st, cast.HAIR, "cast %s hair_style" % nm): cast.hair(sp, st)
        ok = set(KNOWN) | {k for r in cast.ROLES.values() for k in r}
        for k in lk:
            if k not in ok: self.E("cast %s look: unknown word '%s'%s" % (nm, k, self.near(k, ok)))
        if lk.get("hat"): self.pick(lk["hat"], "cowboy straw flat bowler top toque chief helmet beanie cap scarf".split(), "cast %s hat" % nm)
        sp.update(lk); sp.setdefault("belt", False); sp.setdefault("seed", sum(map(ord, nm)) % 97); return sp
    def cast(self):
        sys.path.insert(0, os.path.join(HERE, "chars")); C = {}; roles = {}; import random
        for nm, d in (self.s.get("cast") or {}).items():
            d = d or {}; w = "cast " + nm
            if not self.keys(d, "cast", w): continue
            sp = self.look(nm, d); p = dict(role="s_" + nm, h=float(d.get("height", 1.7)), on=self.on(d.get("on"), w), seed=sp["seed"], mood=d.get("mood", "neutral"), facing=d.get("facing"), acts=[]); self.pick(p["mood"], MOODS, w + " mood")
            if d.get("drives"): sp["bodyh"] = min(1.5, sp.get("bodyh", 1.5)); p["drives"] = d["drives"]; self.pick(d["drives"], self.s.get("cars") or {}, w + " drives")
            elif "at" not in d: self.E("%s needs a place: at: [x, y]" % w)
            p["at"] = self.xy(d.get("at", [0, 0]), w); p["ground"] = [[1, self.ground(d["ground"], w)]] if "ground" in d else []; self.hold(p, d.get("hold"), w); roles[p["role"]] = sp; C[nm] = p
        for nm, d in (self.s.get("crowd") or {}).items():
            w = "crowd " + nm
            if not self.keys(d, "crowd", w): continue
            r = random.Random(d.get("seed", sum(map(ord, nm)))); n = int(d.get("n", 5)); pts = None
            if n > 24: self.W("%s has %d people; more than about 24 on screen at once is slow on this laptop" % (w, n))
            if "along" in d: a = d["along"]; pts = self.things[a]["pts"] if isinstance(a, str) and a in self.things and "pts" in self.things[a] else [self.xy(q, w) for q in a] if isinstance(a, list) else self.E("%s: 'along' is a trail or road id, or a list of places" % w)
            elif not ("at" in d or "box" in d): self.E("%s needs along, at or box" % w); continue
            for i in range(n):
                role = "p%d" % (d.get("look", 1) + i if isinstance(d.get("look", 1), int) else 1 + i); p = dict(role=role, h=round(float(d.get("height", 1.68)) * r.uniform(.93, 1.07), 3), on=self.on(d.get("on"), w), seed=i * 3 + 2, mood=d.get("mood", "neutral"), acts=[], crowd=nm)
                if pts: p["along"] = dict(pts=pts, start=i * float(d.get("spacing", 4.0)) + r.uniform(-.8, .8), v=float(d.get("speed", 1.5)) * r.uniform(.94, 1.06), side=r.uniform(-1, 1) * float(d.get("jitter", .35)), back=(i % 2 == 1) if d.get("spread", True) else False); p["at"] = pts[0]
                elif "box" in d:
                    x0, y0, x1, y1 = d["box"]
                    for _ in range(80):
                        q = [r.uniform(x0, x1), r.uniform(y0, y1)]
                        if all(math.dist(q, o["at"]) > .75 for o in C.values()): break
                    p["at"] = q
                else: q = self.xy(d["at"], w); p["at"] = [q[0] + (i - (n - 1) / 2) * .85 + r.uniform(-.12, .12), q[1] + (i % 2) * .7 + r.uniform(-.15, .15)]
                h = d.get("hold"); self.hold(p, h[i % len(h)] if isinstance(h, list) else h, w)
                if d.get("pose"): p["pose"] = d["pose"]; self.pick(d["pose"], POSES, w + " pose")
                C["%s%d" % (nm, i + 1)] = p
        self.C = C; self.groups = {nm: [k for k, p in C.items() if p.get("crowd") == nm] for nm in (self.s.get("crowd") or {})}
        for l in self.s["script"]:
            if l.get("by"):
                if self.pick(l["by"], C, "script %s by" % l["id"]): q = next(x for x in self.J["lines"] if x["id"] == l["id"]); C[l["by"]].setdefault("says", []).append([q["s"], q["e"]])
        json.dump(roles, open(os.path.join(self.b, "cast.json"), "w", encoding="utf-8"), indent=1); return C
    def ground(self, g, w):
        """where the feet have to be from now on: the id of a trail, road, area or jetty, or 'any'. The look-check fails when they are somewhere else"""
        if g != "any" and g not in self.things: self.E("%s ground: no thing called '%s'%s" % (w, g, self.near(g, self.things)))
        return g
    def hold(self, p, h, w):
        if not h: return
        h = h if isinstance(h, dict) else {"prop": h}; pr = h.get("prop") or ("placard" if h.get("sign") else None)
        if self.pick(pr, PROPS, w + " hold"):
            if pr == "placard": s = h.get("sign"); self.signs_used.add(s) if s else self.E("%s: a placard needs a sign" % w)
            p.setdefault("holds", []).append(dict(prop=pr, sign=h.get("sign"), f0=self.fr(h["at"], w) if "at" in h else 1, f1=self.fr(h["until"], w) if "until" in h else self.NF))
    def acts(self):
        for i, a in enumerate(self.s.get("act") or []):
            w = "act %d" % (i + 1)
            if not self.keys(a, "act", w): continue
            f = self.fr(a.get("at", "start"), w); who = a.get("who"); who = who if isinstance(who, list) else [who]; ppl = [k for x in who for k in (self.groups.get(x) or ([x] if x in self.C else []))]
            if not ppl: self.E("%s: nobody is called '%s'%s" % (w, a.get("who"), self.near(a.get("who"), list(self.C) + list(self.groups))))
            if "mood" in a: self.pick(a["mood"], MOODS, w + " mood")
            if "pose" in a: self.pick(a["pose"], POSES, w + " pose")
            e = {k: a[k] for k in ("mood", "pose", "jump", "face", "look") if k in a}; e["f"] = f
            if "ground" in a:
                for k in ppl: self.C[k].setdefault("ground", []).append([f, self.ground(a["ground"], w)])
            if "walk" in a:
                q = a["walk"]; q = [q] if isinstance(q, str) or (isinstance(q, list) and q and not isinstance(q[0], (list, str))) else q; e["walk"] = [self.xy(x, w) for x in q]
                if "over" in a: e["over"] = float(a["over"])
            if "place" in a: e["place"] = self.xy(a["place"], w)
            for j, k in enumerate(ppl):
                self.hold(self.C[k], dict(prop=a["hold"], at=a.get("at", "start")) if isinstance(a.get("hold"), str) else dict(a["hold"], at=a.get("at", "start")) if a.get("hold") else None, w); g = dict(e); g["f"] = f + (j * 3) % 8 if len(ppl) > 1 else f; self.C[k]["acts"].append(g)
                if self.C[k].get("along") and ("walk" in g or "place" in g): self.W("%s: %s walks along a path already, so 'walk' is ignored" % (w, k))
        for p in self.C.values(): p["acts"].sort(key=lambda e: e["f"])
    def cars(self):
        out = {}
        for nm, d in (self.s.get("cars") or {}).items():
            w = "car " + nm
            if not self.keys(d, "cars", w): continue
            c = dict(style=d.get("style", "sedan"), color=d.get("color", "#c8322a"), taxi=bool(d.get("taxi")), on=self.on(d.get("on"), w), hero=any(p.get("drives") == nm for p in self.C.values())); self.pick(c["style"], ("sedan", "hatch", "van"), w + " style")
            c["path"] = [self.xy(p, w) for p in d.get("path") or ([d["park"]] if "park" in d else [])]; c["turn"] = float(d["park"][2]) if "park" in d and len(d["park"]) > 2 else 0.0
            if not c["path"]: self.E("%s needs a path or a park place" % w)
            c["f0"] = self.fr(d.get("at", "start"), w); L = sum(math.dist(p[:2], q[:2]) for p, q in zip(c["path"], c["path"][1:])); over = float(d["over"]) if "over" in d else (L / float(d.get("speed", 9.0)) if L else 1.0); c["f1"] = c["f0"] + max(1, int(over * FPS))
            if L / max(.1, over) > 22: self.W("%s drives at %d m/s, that will look like a jump" % (w, L / over))
            out[nm] = c
        return out
    def camera(self):
        K = []; last = None; C = self.s.get("camera") or []
        if not C: self.E("the story has no camera checkpoints")
        for i, c in enumerate(C):
            w = "camera %d" % (i + 1)
            if not self.keys(c, "camera", w): continue
            f = min(self.NF, self.fr(c.get("at", "start"), w)); k = dict(f=f, cut=bool(c.get("cut")) or i == 0, shot=c.get("shot", last["shot"] if last else "medium"), see=c.get("see", last["see"] if last else None)); self.pick(k["shot"], SHOTS, w + " shot")
            for n in ("from", "dist", "up", "lens", "aim", "shift", "offset"):
                if n in c: k[n] = c[n]
            s = k["see"]
            if isinstance(s, list) and s and isinstance(s[0], (int, float)): k["see"] = [self.xy(s, w) + ([1.0] if len(s) < 3 else [])]
            elif s is None: self.E("%s needs 'see': a person, a crowd, a thing, a car or a place" % w); continue
            else:
                ss = s if isinstance(s, list) else [s]; out = []
                for x in ss:
                    if x in self.groups: out += self.groups[x]
                    elif x in self.C or x in self.things or x in self.cars_: out.append(x)
                    else: self.E("%s: nothing is called '%s'%s" % (w, x, self.near(x, list(self.C) + list(self.things) + list(self.cars_) + list(self.groups))))
                k["see"] = out
            if K and f <= K[-1]["f"]: self.E("%s is at frame %d, not after the checkpoint before it (frame %d)" % (w, f, K[-1]["f"])); continue
            if k["cut"] and K: e = dict(K[-1]); e.pop("cut"); K[-1].setdefault("hold", f - 1)
            K.append(k); last = k
        if K: K[0]["f"] = 1
        return K
    def rest(self):
        s = self.s; L = []; W = []; SE = []; FX_ = []
        for i, d in enumerate(s.get("light") or [{"at": "start", "is": "day"}]):
            w = "light %d" % (i + 1)
            if self.pick(d.get("is"), TIMES, w): L.append(dict(f=self.fr(d.get("at", "start"), w), over=float(d.get("over", 1.2)), v=list(TIMES[d["is"]]), name=d["is"]))
        wd = s.get("wind", "breeze"); wd = [{"at": "start", "is": wd}] if isinstance(wd, str) else wd
        for i, d in enumerate(wd):
            if self.pick(d.get("is"), WIND, "wind"): W.append([self.fr(d.get("at", "start"), "wind"), WIND[d["is"]]])
        se = s.get("season", "summer"); se = [{"at": "start", "is": se}] if isinstance(se, str) else se
        for d in se:
            if self.pick(d.get("is"), ("summer", "autumn", "winter", "spring"), "season"): SE.append(dict(f=self.fr(d.get("at", "start"), "season"), over=float(d.get("over", 1.5)), name=d["is"]))
        for i, d in enumerate(s.get("fx") or []):
            w = "fx %d" % (i + 1)
            if not self.keys(d, "fx", w) or not self.pick(d.get("is"), FX, w): continue
            f = self.fr(d.get("at", "start"), w); x = dict(f=f, f1=f + int(float(d.get("for", 2.0)) * FPS), kind=d["is"], n=float(d.get("amount", 1.0)), size=float(d.get("size", 1.0)))
            if "near" in d: self.pick(d["near"], list(self.C) + list(self.things) + list(self.cars_), w + " near"); x["near"] = d["near"]
            if "where" in d: x["where"] = self.xy(d["where"], w)
            FX_.append(x)
        return L, W, SE, FX_
    def sound(self):
        lib = json.load(open(os.path.join(KIT, "library", "sfx.json"), encoding="utf-8")); out = []; cred = []
        for i, d in enumerate(self.s.get("sfx") or []):
            w = "sfx %d" % (i + 1)
            if not self.keys(d, "sfx", w) or not self.pick(d.get("play"), lib, w): continue
            l = lib[d["play"]]; f = self.sec(d.get("at", "start"), w); ln = d.get("len", l.get("len", 1.0)); ln = self.sec(ln[3:].strip(), w) - f if isinstance(ln, str) and ln.startswith("to ") else float(ln)
            out.append(dict(t=f, file=l["file"], st=float(d.get("from", l.get("st", 0))), len=ln, db=float(d.get("db", l.get("db", -15))), fade=d.get("fade", l.get("fade", [.01, .15])), pan=float(d.get("pan", 0)), hz=d.get("soft", l.get("hz")), name=d["play"])); cred.append(l["file"])
        m = self.s.get("music"); mu = None
        if m:
            m = m if isinstance(m, dict) else {"track": m}; root = settings.MUSIC; root = os.path.abspath(root); tr = [os.path.join(a, f) for a, _, fs in os.walk(root) for f in fs if f.endswith(".mp3")]; h = [t for t in tr if str(m["track"]).lower() in os.path.basename(t).lower()] or sorted(t for t in tr if os.path.basename(os.path.dirname(t)) == m["track"])
            if h: mu = dict(file=h[0], db=float(m.get("db", -19)), st=float(m.get("from", 0)), dips=[[self.sec(a, "music"), self.sec(b, "music"), float(v)] for a, b, v in m.get("dips", [])])
            else: self.E("music: nothing matches '%s'%s" % (m["track"], self.near(m["track"], [os.path.basename(t)[:-4] for t in tr] + ["calm", "dramatic", "mystery", "sad"])))
        return dict(cues=out, music=mu)
    def sense(self, F):
        """things that are allowed but usually wrong"""
        H = [d for d in F["world"]["things"] if d["kind"] == "house"]; B = []
        for d in H: w, dp = d.get("size", [10, 9]); x, y = d["at"][:2]; B.append((d.get("id", "a house"), {"s": [x - w / 2, y, x + w / 2, y + dp], "n": [x - w / 2, y - dp, x + w / 2, y], "e": [x - dp, y - w / 2, x, y + w / 2], "w": [x, y - w / 2, x + dp, y + w / 2]}[d.get("face", "s")]))
        for nm, p in self.C.items():
            if p.get("drives"): continue
            for q in ([p["at"]] if not p.get("along") else []) + [x for e in p["acts"] for x in e.get("walk", []) + ([e["place"]] if "place" in e else [])]:
                for b, (x0, y0, x1, y1) in B:
                    if x0 < q[0] < x1 and y0 < q[1] < y1: self.E("%s would stand inside '%s' at %s" % (nm, b, q[:2]))
        C = F["camera"]
        for a, b in zip(C, C[1:]):
            if b["f"] - a["f"] < 8 and not b["cut"]: self.W("camera: only %d frames between two checkpoints near %.1f s, that will jerk" % (b["f"] - a["f"], a["f"] / 24))
        cuts = [c["f"] for c in C if c["cut"]]
        for nm, p in self.C.items():
            for e in p["acts"]:
                if "place" in e and min(abs(e["f"] - c) for c in cuts) > 0 and not p.get("crowd"): self.W("%s jumps to a new place at %.2f s, but the nearest cut is at %.2f s: use the same time as the cut" % (nm, (e["f"] - 1) / 24, (min(cuts, key=lambda c: abs(c - e["f"])) - 1) / 24))
        runs = [c["f"] for c in C] + [F["nf"]]; g = max((b - a, a) for a, b in zip(runs, runs[1:]))
        if g[0] > 5 * 24: self.W("camera: nothing new for %.1f seconds after %.1f s" % (g[0] / 24, g[1] / 24))
        if F["nf"] / 24 > 62: self.W("the story is %.0f s long; a Short is usually under 60" % (F["nf"] / 24))
        ids = {l["id"] for l in self.J["lines"]}
        if not F["sound"]["cues"]: self.W("no sound effects")
    def run(self):
        s = self.s
        if not isinstance(s, dict): raise SystemExit("story.yaml is empty")
        self.keys(s, "story", "story"); self.signs_used = set()
        if not self.voice(): return None
        self.NF = int(round(self.J["T"] * FPS)); w = self.world(); self.cast(); self.acts(); self.cars_ = self.cars(); cam = self.camera(); L, W, SE, FX_ = self.rest(); so = self.sound(); self.signs()
        F = dict(title=s.get("title", os.path.basename(self.dir)), nf=self.NF, fps=FPS, world=w, people=self.C, cars=self.cars_, camera=cam, light=L, wind=W, season=SE, fx=FX_, sound=so, captions=s.get("captions", True) is not False, signs=s.get("signs") or {})
        if not self.err: self.sense(F)
        if self.err: return None
        json.dump(F, open(os.path.join(self.b, "film.json"), "w", encoding="utf-8"), indent=1); return F


KNOWN = "stripes skirt hat hat_col band coat coat_kind shirt plaid tie vest hivis belt belt3 apron suspenders leather_vest bandana moustache beard glasses monocle freckles stubble blush hair hair_style base bodyw bodyh headk seed".split()
