"""Master one Short / chapter mix for YouTube (2026-11-25): a STATIC gain to -14 LUFS integrated, then a look-ahead peak limiter at
-1.5 dBFS (4x oversampled peak estimate). Static, so the narration-aware music levels from mix.py survive untouched. The old
ffmpeg `loudnorm` single-pass on the device acted as an automatic gain control and could pull the music back up in long pauses.
Rewrites <dir>/out/mix.wav (keeps the unmastered one as out/mix-pre.wav the first time) and adds the numbers to out/levels.json.
Usage: python master.py <dir> [target_lufs]"""
import sys, os, json, shutil, numpy as np, soundfile as sf, pyloudnorm as pyln
from scipy.signal import resample_poly
from scipy.ndimage import minimum_filter1d, uniform_filter1d

D = sys.argv[1]; TARGET = float(sys.argv[2]) if len(sys.argv) > 2 else -14.0; CEIL = 10 ** (-1.5 / 20)
src = os.path.join(D, 'out', 'mix.wav'); pre = os.path.join(D, 'out', 'mix-pre.wav')
lp = os.path.join(D, 'out', 'levels.json'); L = json.load(open(lp)) if os.path.exists(lp) else {}
if 'lufs' not in L or not os.path.exists(pre): shutil.copy(src, pre)   # mix.py rewrites levels.json without 'lufs': mix.wav is a fresh, unmastered mix
# (otherwise mix.wav is already mastered: master again from mix-pre.wav, so re-running is idempotent)
x, sr = sf.read(pre, always_2d=True)
meter = pyln.Meter(sr); i0 = meter.integrated_loudness(x)
y = x * 10 ** ((TARGET - i0) / 20)
# look-ahead limiter: per-sample gain needed to keep the (oversampled) peak under the ceiling, held over a 5 ms window
# (min filter = look-ahead + hold), then smoothed (attack/release ~5 ms) so it never clicks
pk = np.abs(resample_poly(y, 4, 1, axis=0)).max(1).reshape(-1, 4).max(1)[:len(y)]
need = np.minimum(1.0, CEIL / np.maximum(pk, 1e-9))
w = int(sr * .005); g = uniform_filter1d(minimum_filter1d(need, size=2 * w + 1), size=w)   # smoothing a ±w hold over w never rises above `need`
y = y * g[:, None]
y = np.clip(y, -CEIL, CEIL)   # belt and braces (the gain above already keeps it under)
i1 = meter.integrated_loudness(y); lim = 20 * np.log10(g.min() + 1e-12); limited = float((g < .999).mean() * 100)
sf.write(src, y.astype(np.float32), sr, subtype='PCM_16')
L.update({'lufs_before': round(i0, 2), 'lufs': round(i1, 2), 'gain_db': round(TARGET - i0, 2), 'limiter_max_db': round(lim, 2), 'limited_pct': round(limited, 2)})
json.dump(L, open(lp, 'w'))
print(f"master: {i0:.1f} -> {i1:.1f} LUFS (gain {TARGET - i0:+.1f} dB) · limiter max {lim:.1f} dB on {limited:.1f}% of samples")
