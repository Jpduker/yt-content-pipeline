"""acting: motion clips + paths + hand targets + looks -> bone matrices. Everything in story space (Y up), time in seconds.
Feet: the walk clip runs exactly as fast as the path needs, then every footfall is nailed to the floor with leg IK."""
import math, numpy as np
from skel import Skel, IX, NB, PAR, NM, C, qmat, qmul, slerp, RQ, RP
PI = math.pi; V = lambda *a: np.array(a, float)


def _up(j, i):
    while j >= 0:
        if j == i: return True
        j = PAR[j]
    return False


DESC = {n: np.array([j for j in range(NB) if _up(j, IX[n])]) for n in NM}
ease = lambda t: (lambda x: x * x * (3 - 2 * x))(np.clip(t, 0, 1))
def keyed(ts, ks, d=0.0, over=.22):
    """ks = [(t, value[, over])]: value eases in over a moment, starting at t"""
    if ks is None: return np.full(len(ts), d, float) if np.isscalar(d) else np.tile(np.asarray(d, float), (len(ts), 1))
    if not isinstance(ks, list): ks = [(-1e9, ks)]
    v0 = np.asarray(ks[0][1], float); out = np.tile(v0, (len(ts),) + (1,) * v0.ndim) if v0.ndim else np.full(len(ts), float(v0))
    for k in ks[1:]: w = ease((ts - k[0]) / max(1e-3, k[2] if len(k) > 2 else over)); w = w.reshape(-1, *([1] * v0.ndim)); out = out + (np.asarray(k[1], float) - out) * w
    return out
def rot(axis, a):
    a = np.atleast_1d(np.asarray(a, float)); ax = np.broadcast_to(np.asarray(axis, float), (len(a), 3)); ax = ax / np.maximum(1e-9, np.linalg.norm(ax, axis=1, keepdims=True)); s, c = np.sin(a)[:, None, None], np.cos(a)[:, None, None]; K = np.zeros((len(a), 3, 3)); x, y, z = ax.T
    K[:, 0, 1], K[:, 0, 2], K[:, 1, 0], K[:, 1, 2], K[:, 2, 0], K[:, 2, 1] = -z, y, z, -x, -y, x; return np.eye(3) + s * K + (1 - c) * (K @ K)
def between(a, b):
    """shortest turn from a to b"""
    a = a / np.maximum(1e-9, np.linalg.norm(a, axis=1, keepdims=True)); b = b / np.maximum(1e-9, np.linalg.norm(b, axis=1, keepdims=True)); ax = np.cross(a, b); s = np.linalg.norm(ax, axis=1); c = (a * b).sum(1); ang = np.arctan2(s, c); ax = np.where(s[:, None] < 1e-6, np.array([0, 1.0, 0]), ax); return ax, ang
FING = [i for i, n in enumerate(NM) if n.startswith(("index", "middle", "ring", "pinky", "thumb"))]
def _f(clip, fr): return C[clip + "_R"][fr].astype(float)
FP = {"flat": RQ, "fist": _f("idle-a", 10), "relax": slerp(RQ, _f("idle-a", 10), .34), "grip": slerp(RQ, _f("idle-a", 10), .80), "hold": slerp(RQ, _f("idle-a", 10), .58), "claw": slerp(RQ, _f("idle-a", 10), .45)}
FP["point"] = FP["fist"].copy()
for n in NM:
    if n.startswith("index"): FP["point"][IX[n]] = RQ[IX[n]]
FP["thumb"] = FP["fist"].copy()
for n in NM:
    if n.startswith("thumb"): FP["thumb"][IX[n]] = RQ[IX[n]]
MASK = {"rarm": [i for i in range(NB) if _up(i, IX["clavicle_r"])], "larm": [i for i in range(NB) if _up(i, IX["clavicle_l"])]}; MASK["arms"] = MASK["rarm"] + MASK["larm"]; MASK["upper"] = [i for i in range(NB) if _up(i, IX["spine_01"])]; MASK["head"] = [i for i in range(NB) if _up(i, IX["neck_01"])]
_STR = {}


def stride(sk, clip):
    """metres per second the clip itself walks at, read from the planted foot"""
    k = (clip, round(sk.leg * sk.size, 4))
    if k not in _STR:
        n = len(C[clip + "_R"]) - 1; R, p = sk.fk(*sk.clip(clip, np.arange(n))); v = []
        for s in "lr":
            b = p[:, IX["ball_" + s]]; dz = (np.roll(b[:, 2], -1) - b[:, 2]) * 30; low = b[:, 1] < b[:, 1].min() + .025 * sk.size; v += list(-dz[low & (dz < 0)])
        _STR[k] = max(.15, float(np.median(v)))
    return _STR[k]


class Path:
    def __init__(s, pts, r=.35):
        """a floor path with rounded corners"""
        P = [np.array([q[0], 0, q[1]], float) for q in pts]; out = [P[0]]
        for a, b, c in zip(P, P[1:], P[2:]):
            d0, d1 = b - a, c - b; l0, l1 = np.linalg.norm(d0), np.linalg.norm(d1); q = min(r, l0 * .45, l1 * .45); u, v = b - d0 / l0 * q, b + d1 / l1 * q; out += [(1 - t) ** 2 * u + 2 * t * (1 - t) * b + t * t * v for t in np.linspace(0, 1, 9)]
        s.P = np.array(out + [P[-1]]); s.L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(s.P, axis=0), axis=1))]; s.len = s.L[-1]
    def at(s, d): d = np.clip(d, 0, s.len); return np.stack([np.interp(d, s.L, s.P[:, i]) for i in range(3)], 1)
    def head(s, d, h=.16): a, b = s.at(np.asarray(d) - h), s.at(np.asarray(d) + h); u = b - a; return np.arctan2(u[:, 0], u[:, 2])


def trap(t, e): t = np.clip(t, 0, 1); k = 1 / (1 - e); return np.where(t < e, k * t * t / (2 * e), np.where(t < 1 - e, k * (t - e / 2), 1 - k * (1 - t) ** 2 / (2 * e))) if e > 1e-3 else t


class Act:
    """one person in one shot"""
    def __init__(s, who, clip="idle-a", at=(0, 0), face=0.0, walk=None, start=0.0, speed=1.0, seat=None, over=(), hands=None, fingers=None, look=None, lean=None, twist=None, roll=None, nod=None, tilt=None, turn=None, sink=None, mood="calm", gaze=None, says=None, feet=True, hop=None, hd=None, y=0.0, elbow=None, stay=False, shrug=None, blink=True, scale=1.0):
        s.__dict__.update({k: v for k, v in locals().items() if k != "s"}); s.sk = Skel.load(who); s.hands = hands or {}; s.fingers = fingers or {}
    # ---- the pose track
    def solve(s, ts):
        ts = np.asarray(ts, float); T = len(ts); sk = s.sk; clips = s.clip if isinstance(s.clip, list) else [(-1e9, s.clip)]; Q = P = None
        for k in clips:      # (t, clip, start frame, speed, hold?) crossfades
            t0, nm = k[0], k[1]; st = k[2] if len(k) > 2 else s.start; sp = k[3] if len(k) > 3 else s.speed; fr = st + np.maximum(0, ts - max(t0, ts[0] - 0 if t0 < -1e8 else t0)) * 30 * sp
            if len(k) > 4 and k[4]: fr = np.minimum(fr, len(C[nm + "_R"]) - 1.02)
            q, p = sk.clip(nm, fr); w = ease((ts - t0) / .28)[:, None, None]
            Q, P = (q, p) if Q is None else (slerp(Q, q, w), P + (p - P) * w)
        pos = keyed(ts, s.at if isinstance(s.at, list) else [(-1e9, s.at)]); pos = np.stack([pos[:, 0], np.full(T, 0.0), pos[:, 1]], 1); hd = np.radians(keyed(ts, s.face if isinstance(s.face, list) else [(-1e9, s.face)], over=.45)); mv = np.zeros(T)
        for w in s.walk or []:      # dict(path, t0, t1, clip, ease, face0)
            pa = Path(w["path"], w.get("r", .35)); u = (ts - w["t0"]) / (w["t1"] - w["t0"]); d = trap(u, w.get("ease", .12)) * pa.len; on = ts >= w["t0"]; c = w.get("clip", "walk"); st = stride(sk, c); ph = d / st * 30 + w.get("phase", 0)      # the legs turn exactly with the distance
            q, p = sk.clip(c, ph); e0, e1 = w.get("in", .25), w.get("out", .30); g = ease((ts - w["t0"]) / e0) if e0 > 0 else on.astype(float); g = g * (1 - ease((ts - w["t1"] + .12) / e1)) if e1 > 0 else g * (ts <= w["t1"] + 1e-6); mv = np.maximum(mv, g); Q = slerp(Q, q, g[:, None, None]); P = P + (p - P) * g[:, None, None]
            pos = np.where(on[:, None], pa.at(d), pos); h = pa.head(d) + (PI if w.get("back") else 0); ref = hd; h = ref + (h - ref + PI) % (2 * PI) - PI; hh = ease((ts - w["t0"] + .1) / .35) * (1 - (ease((ts - w["t1"] + .1) / .45) if w.get("settle", True) else 0)); hd = hd + (h - hd) * hh
        for o in s.over:      # (t0, t1, clip, mask, start, speed[, strength])
            t0, t1, nm, mk, st, sp = o[:6]; k = o[6] if len(o) > 6 else 1.0; q, _ = sk.clip(nm, st + np.maximum(0, ts - t0) * 30 * sp) if sp else sk.clip(nm, np.full(T, st)); w = k * ease((ts - t0) / .25) * (1 - ease((ts - t1) / .25)); m = MASK[mk]; Q[:, m] = slerp(Q[:, m], q[:, m], w[:, None, None])
        for sd in "lr":
            for k in ([(-1e9, s.fingers[sd])] if isinstance(s.fingers.get(sd), str) else s.fingers.get(sd) or []): w = ease((ts - k[0]) / .15)[:, None, None]; m = [i for i in FING if NM[i].endswith("_" + sd)]; Q[:, m] = slerp(Q[:, m], np.broadcast_to(FP[k[1]][m], (T, len(m), 4)), w)
        R, p = sk.fk(Q, P); H = rot((0, 1, 0), hd); s.ts = ts; s.R = R; s.p = p; s.H = H
        # body shape first, still facing +Z
        s.add(("spine_01", "spine_02", "spine_03"), (1, 0, 0), keyed(ts, s.lean) if s.lean is not None else None); s.add(("spine_01", "spine_02", "spine_03"), (0, 1, 0), keyed(ts, s.twist) if s.twist is not None else None); s.add(("spine_01", "spine_02", "spine_03"), (0, 0, 1), keyed(ts, s.roll) if s.roll is not None else None)
        if s.shrug is not None:
            a = keyed(ts, s.shrug)
            for sd, e in (("l", 1), ("r", -1)): s.add(("clavicle_" + sd,), (0, 0, 1), a * e)
        s.add(("neck_01", "head"), (1, 0, 0), keyed(ts, s.nod) if s.nod is not None else None); s.add(("neck_01", "head"), (0, 0, 1), keyed(ts, s.tilt) if s.tilt is not None else None); s.add(("neck_01", "head"), (0, 1, 0), keyed(ts, s.turn) if s.turn is not None else None)
        if s.sink is not None: s.p[..., 1] -= keyed(ts, s.sink)[:, None] * sk.size
        R = s.R = H[:, None] @ s.R; p = s.p = np.einsum("tij,tbj->tbi", H, s.p) + pos[:, None]; s.p[..., 1] += s.y; s.ground = s.y
        if s.seat is not None:      # sit on something: the bottom rests on it, the feet reach for the floor
            b = IX["pelvis"]; off = np.zeros((T, 3)); st = keyed(ts, s.seat if isinstance(s.seat, list) else [(-1e9, s.seat)]); off[:, 1] = st + .105 * sk.size - p[:, b, 1]; s.p += off[:, None]
        if s.hop is not None: s.p[..., 1] += keyed(ts, s.hop)[:, None]
        if s.feet: s.plant(mv)
        if s.look is not None: s.lookat()
        s.reach(); s.clear(); return s.R, s.p
    def add(s, bones, ax, deg):
        if deg is None: return
        for b in bones: s.turnj(b, rot(ax, np.radians(deg) / len(bones)))
    def turnj(s, b, D):
        i, d = IX[b], DESC[b]; c = s.p[:, i:i + 1].copy(); s.R[:, d] = D[:, None] @ s.R[:, d]; s.p[:, d] = c + np.einsum("tij,tbj->tbi", D, s.p[:, d] - c)
    def two(s, a, b, c, goal, w, pole=None):
        """two-bone IK: joints a-b-c, c goes to goal (weight w); the elbow or knee keeps its side"""
        A, B, G = s.p[:, IX[a]], s.p[:, IX[b]], s.p[:, IX[c]]; goal = G + (goal - G) * w[:, None]; l1 = np.linalg.norm(B - A, axis=1); l2 = np.linalg.norm(G - B, axis=1); d = goal - A; L = np.linalg.norm(d, axis=1); Lm = np.clip(L, abs(l1 - l2) + 1e-3, (l1 + l2) * .9985); u = d / np.maximum(1e-9, L)[:, None]
        pl = (B - A) if pole is None else (B - A) * (1 - w[:, None]) + pole * w[:, None] * l1[:, None]; pl = pl - u * (pl * u).sum(1, keepdims=True); n = np.linalg.norm(pl, axis=1, keepdims=True); pl = np.where(n < 1e-5, np.cross(u, np.array([1.0, 0, 0])), pl / np.maximum(1e-9, n)); ca = np.clip((l1 ** 2 + Lm ** 2 - l2 ** 2) / (2 * l1 * Lm), -1, 1); B2 = A + u * (l1 * ca)[:, None] + pl * (l1 * np.sqrt(1 - ca ** 2))[:, None]
        s.turnj(a, rot(*between(B - A, B2 - A))); B3, G3 = s.p[:, IX[b]], s.p[:, IX[c]]; s.turnj(b, rot(*between(G3 - B3, A + u * Lm[:, None] - B3)))
    def plant(s, mv):
        """nail every footfall: while the ball of a foot is on the floor it does not move"""
        sk = s.sk; T = len(s.ts); y0 = s.ground
        for sd in "lr":
            b, f = s.p[:, IX["ball_" + sd]].copy(), s.p[:, IX["foot_" + sd]].copy(); rest = .02 * sk.size; keep = s.R[:, IX["foot_" + sd]].copy(); dt = max(1e-4, (s.ts[-1] - s.ts[0]) / max(1, T - 1)); gr = lambda q: np.linalg.norm(np.gradient(q, axis=0)[:, [0, 2]], axis=1) / dt if T > 2 else np.zeros(T); low = (b[:, 1] - y0 < rest + .05 * sk.size) & (gr(b) < np.maximum(.22, .42 * gr(s.p[:, IX['pelvis']]))); cor = np.zeros((T, 3)); done = np.zeros(T, bool); i = 0; seg = []
            while i < T:
                if low[i]:
                    j = i
                    while j + 1 < T and low[j + 1]: j += 1
                    # a long stand is one footfall too; split it where the body itself has moved on
                    k0 = i
                    for k in range(i + 1, j + 2):
                        if k == j + 1 or np.linalg.norm((b[k] - b[k0])[[0, 2]]) > .16 * sk.size: seg.append((k0, k - 1)); k0 = k
                    i = j + 1
                else: i += 1
            for a, c in seg:
                m = b[a + (c - a) // 2] if c - a > 1 else b[a]; cor[a:c + 1] = np.array([m[0], 0, m[2]]) - b[a:c + 1] * [1, 0, 1]; done[a:c + 1] = True
            if done.any():
                x = np.arange(T); g = x[done]
                for q in (0, 2): cor[:, q] = np.where(done, cor[:, q], np.interp(x, g, cor[g, q]))
                for a, c in seg:      # hand over softly
                    pass
            K = np.array([1, 3, 4, 3, 1], float) / 12;
            if T > 8: cor = np.stack([np.convolve(np.pad(cor[:, q], 2, "edge"), K, "valid") for q in range(3)], 1)
            toe = s.p[:, IX["ball_leaf_" + sd], 1]; lowest = np.minimum(np.minimum(b[:, 1], toe) - rest * .8, f[:, 1] - (sk.p0[IX["foot_" + sd], 1])) - y0; up = np.maximum(0, -lowest); dn = np.where(low & (mv < .5), np.minimum(0, -(b[:, 1] - rest - y0)), 0) if s.seat is None else -(np.minimum(b[:, 1] - rest, f[:, 1] - sk.p0[IX["foot_" + sd], 1]) - y0); cor[:, 1] = np.where(up > 0, up, dn)
            s.two("thigh_" + sd, "calf_" + sd, "foot_" + sd, f + cor, np.ones(T))
            if s.seat is not None or True:      # the sole stays as level as the clip had it; on the floor it lies flat
                flat = s.H @ sk.R0[IX["foot_" + sd]]; k = np.ones(T) * (1 if s.seat is not None else 0); q = keep + (flat - keep) * k[:, None, None]; u, _, vt = np.linalg.svd(q); q = u @ vt; i = IX["foot_" + sd]; s.turnj("foot_" + sd, q @ np.swapaxes(s.R[:, i], 1, 2))
    def val(s, v):
        """a target: a point, a function of time, or another person's joint (act, joint[, offset])"""
        if callable(v): return np.array([v(t) for t in s.ts], float)
        if isinstance(v, tuple) and isinstance(v[0], Act): a = v[0]; q = a.p[:, IX[v[1]]] + (np.asarray(v[2]) if len(v) > 2 else 0); return q if len(q) == len(s.ts) else np.stack([np.interp(s.ts, a.ts, q[:, i]) for i in range(3)], 1)
        return np.tile(np.asarray(v, float), (len(s.ts), 1))
    def eyes(s): i = IX["head"]; return s.p[:, i] + np.einsum("tij,j->ti", s.R[:, i] @ s.sk.R0[i].T, s.sk.head[:3] - s.sk.p0[i])
    def lookat(s):
        ks = s.look if isinstance(s.look, list) else [(-1e9, s.look)]; e = s.eyes(); g = e + np.einsum("tij,j->ti", s.H, V(0, 0, 2)); W = np.zeros(len(s.ts))
        for k in ks: w = ease((s.ts - k[0]) / .22); t = s.val(k[1]) if k[1] is not None else e + np.einsum("tij,j->ti", s.H, V(0, 0, 2)); g = g + (t - g) * w[:, None]; W = W + ((0 if k[1] is None else (k[2] if len(k) > 2 else .85)) - W) * w
        for b, share in (("neck_01", .35), ("head", 1.0)):
            i = IX["head"]; f = np.einsum("tij,j->ti", s.R[:, i] @ s.sk.R0[i].T, V(0, 0, 1)); d = g - s.eyes(); d = d / np.linalg.norm(d, axis=1, keepdims=True); hf = s.H[:, :, 2]      # not further round than a neck goes
            yaw = np.arctan2(d[:, 0], d[:, 2]) - np.arctan2(hf[:, 0], hf[:, 2]); yaw = (yaw + PI) % (2 * PI) - PI; yaw = np.clip(yaw, -1.25, 1.25) + np.arctan2(hf[:, 0], hf[:, 2]); pit = np.clip(np.arcsin(np.clip(d[:, 1], -1, 1)), -.75, .6); d = np.stack([np.sin(yaw) * np.cos(pit), np.sin(pit), np.cos(yaw) * np.cos(pit)], 1)
            # turn in two clean steps (round, then up or down), so the head never rolls
            yf = np.arctan2(f[:, 0], f[:, 2]); dy = (yaw - yf + PI) % (2 * PI) - PI; s.turnj(b, rot((0, 1, 0), dy * W * share)); f = np.einsum("tij,j->ti", s.R[:, i] @ s.sk.R0[i].T, V(0, 0, 1)); dp = pit - np.arcsin(np.clip(f[:, 1], -1, 1)); ax = np.cross(np.array([0, 1.0, 0]), f); s.turnj(b, rot(ax, -dp * W * share))
    def reach(s):
        """hands = {'r': [(t, target or None[, R or None[, over]])]}; the target is where the palm centre goes"""
        for sd, ks in s.hands.items():
            e = 1 if sd == "l" else -1; i = IX["hand_" + sd]; ks = ks if isinstance(ks, list) else [(-1e9, ks)]; g = s.p[:, i].copy(); W = np.zeros(len(s.ts)); OW = np.zeros(len(s.ts)); O = s.R[:, i].copy()
            for k in ks:
                w = ease((s.ts - k[0]) / (k[3] if len(k) > 3 and k[3] else .25))
                if k[1] is None: W = W * (1 - w); OW = OW * (1 - w); continue
                t = s.val(k[1]); g = np.where((W < 1e-4)[:, None], t, g + (t - g) * w[:, None]); W = W + (1 - W) * w
                if len(k) > 2 and k[2] is not None: r = np.array([k[2](t_) for t_ in s.ts]) if callable(k[2]) else np.broadcast_to(np.asarray(k[2], float), O.shape); q = O + (r - O) * w[:, None, None]; u, _, vt = np.linalg.svd(q); O = u @ vt; OW = OW + (1 - OW) * w
                else: OW = OW * (1 - w)
            pole = np.einsum("tij,j->ti", s.H, np.asarray(s.elbow[sd], float)) if s.elbow and sd in s.elbow else None
            U, A_ = IX["upperarm_" + sd], np.linalg.norm(s.p[0, IX["lowerarm_" + sd]] - s.p[0, IX["upperarm_" + sd]]) + np.linalg.norm(s.p[0, i] - s.p[0, IX["lowerarm_" + sd]])
            for it in range(3):
                pal = s.palm(sd); wr = s.p[:, i]; off = np.einsum("tij,tkj,tk->ti", O, s.R[:, i], pal - wr) * OW[:, None] + (pal - wr) * (1 - OW[:, None]) if OW.max() > 0 and it == 0 else pal - wr; goal = g - off; v = goal - s.p[:, U]; L = np.linalg.norm(v, axis=1); far = np.maximum(0, L - A_ * .97) * W
                if it == 0 and far.max() > 0:      # the collar bone lifts the shoulder towards it
                    c = IX["clavicle_" + sd]; a0 = s.p[:, U] - s.p[:, c]; a1 = a0 + v / np.maximum(1e-6, L)[:, None] * np.minimum(far, .07 * s.sk.size)[:, None]; s.turnj("clavicle_" + sd, rot(*between(a0, a1))); v = goal - s.p[:, U]; L = np.linalg.norm(v, axis=1)
                s.two("upperarm_" + sd, "lowerarm_" + sd, "hand_" + sd, goal, W, pole)
                if OW.max() > 0: q = s.R[:, i] + (O - s.R[:, i]) * OW[:, None, None]; u, _, vt = np.linalg.svd(q); s.turnj("hand_" + sd, (u @ vt) @ np.swapaxes(s.R[:, i], 1, 2))
            more = (goal - s.p[:, i]) * W[:, None]; ml = np.linalg.norm(more, axis=1); k = np.minimum(1, .13 * s.sk.size / np.maximum(1e-6, ml)); more = more * k[:, None]; s.p[:, IX["lowerarm_" + sd]] += more * .45; d = DESC["hand_" + sd]; s.p[:, d] += more[:, None]
    def palm(s, sd):
        """the middle of the palm"""
        i = IX["hand_" + sd]; return s.p[:, i] + .62 * (s.p[:, IX["middle_01_" + sd]] - s.p[:, i])
    def clear(s):
        """hands never go through the head or the belly"""
        for sd in "lr":
            for it in range(2):
                c = s.eyes(); r = s.sk.head[3] + .075 * s.sk.size; h = s.p[:, IX["middle_01_" + sd]]; d = h - c; L = np.linalg.norm(d, axis=1); w = L < r
                if w.any(): s.two("upperarm_" + sd, "lowerarm_" + sd, "hand_" + sd, s.p[:, IX["hand_" + sd]] + d / np.maximum(1e-6, L)[:, None] * (np.maximum(0, r - L))[:, None], np.ones(len(L)))


def handR(fwd, up, sd="r"):
    """a hand's world rotation: fwd = where the fingers point, up = where the back of the hand points"""
    sk0 = RQ; f = np.asarray(fwd, float); f = f / np.linalg.norm(f); u = np.asarray(up, float); u = u - f * (u @ f); u = u / np.linalg.norm(u); x = np.cross(u, f); e = 1 if sd == "l" else -1; rest = np.stack([np.cross(V(0, 1, 0), V(e, 0, 0)), V(0, 1, 0), V(e, 0, 0)], 1); now = np.stack([x, u, f], 1); return now @ rest.T @ _H0[sd]
_s = Skel(); _H0 = {k: _s.R0[IX["hand_" + k]] for k in "lr"}
