"""ListenIdentifyParts for our music library (Vivek 2026-11-24, after mager.co's "identify song parts").
Three phases per track, deterministic, so a Claude that cannot hear can still choose and cut music by its architecture:
  A clock      BPM (librosa beat track), beat grid, key (Krumhansl chroma), duration
  B structure  4 s RMS windows -> sections (INTRO/VERSE/BUILD/PEAK/BREAKDOWN/OUTRO), ASCII energy curve, novelty boundaries
  C spectrum   centroid per bracket (lows < 200 Hz, mids 200-5k, highs > 5k), share of energy per bracket
plus what matters for narration beds:
  voice_clash  share of energy in 300-3400 Hz (the narrator's band) on average and at peaks
  whistle      sustained pure high tones (> 1.2 kHz, spectral flatness < .02, > .25 s): the "beep" Vivek hates
  vocals       crude vocal likelihood (harmonic energy 200-1000 Hz with vibrato-like pitch movement)
  bed_spans    the calmest 20-60 s stretches (good under speech) and the strongest swells (good for reveals)
Usage: listen_parts.py <file or folder> [...] [--json out.json] [--md out.md]"""
import sys, os, json, glob
import numpy as np, librosa
KEYS = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
MAJ = np.array([6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88]); MIN = np.array([6.33, 2.68, 3.52, 5.38, 2.6, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17])
BL = '░▒▓█'

def key_of(chroma):
    c = chroma.mean(1); best = None
    for i in range(12):
        for name, prof in (('major', MAJ), ('minor', MIN)):
            r = np.corrcoef(c, np.roll(prof, i))[0, 1]
            if not best or r > best[0]: best = (r, f'{KEYS[i]} {name}')
    return best[1], round(float(best[0]), 2)

def analyse(path, sr=22050):
    y, _ = librosa.load(path, sr=sr, mono=True); dur = len(y) / sr; hop = 512
    # A · clock
    tempo, beats = librosa.beat.beat_track(y=y, sr=sr, hop_length=hop); tempo = float(np.atleast_1d(tempo)[0])
    bt = librosa.frames_to_time(beats, sr=sr, hop_length=hop)
    on = librosa.onset.onset_detect(y=y, sr=sr, hop_length=hop, units='time')
    yh, yp = librosa.effects.hpss(y); chroma = librosa.feature.chroma_cqt(y=yh, sr=sr, hop_length=hop * 4)
    key, kconf = key_of(chroma)
    # B · structure
    S = np.abs(librosa.stft(y, n_fft=2048, hop_length=hop)); f = librosa.fft_frequencies(sr=sr, n_fft=2048)
    rms = librosa.feature.rms(S=S)[0]; t = librosa.frames_to_time(np.arange(len(rms)), sr=sr, hop_length=hop)
    W = int(4 * sr / hop); win = [(i * hop / sr, float(np.sqrt(np.mean(rms[i:i + W] ** 2)))) for i in range(0, len(rms) - W // 2, W)]
    emax = max(e for _, e in win) or 1; db = [20 * np.log10(max(e, 1e-6) / emax) for _, e in win]
    curve = '\n'.join(f'{int(t0):>4}s {BL[max(0, min(3, int((d + 24) / 6)))] * max(1, int((d + 30) / 1.5))} {d:5.1f} dB' for (t0, _), d in zip(win, db))
    secs = []
    for (t0, e), d in zip(win, db):
        lab = 'PEAK' if d > -3 else 'BUILD' if d > -7 else 'VERSE' if d > -12 else ('INTRO' if t0 < dur * .15 else 'OUTRO' if t0 > dur * .8 else 'BREAKDOWN')
        if secs and secs[-1][2] == lab: secs[-1][1] = t0 + 4
        else: secs.append([t0, t0 + 4, lab])
    secs[-1][1] = round(dur, 1)
    mfcc = librosa.feature.mfcc(y=y, sr=sr, hop_length=hop * 4, n_mfcc=13); bounds = librosa.segment.agglomerative(mfcc, min(10, max(2, int(dur // 20))))
    bounds = [round(float(b), 1) for b in librosa.frames_to_time(bounds, sr=sr, hop_length=hop * 4)]
    # C · spectrum
    P = S ** 2; tot = P.sum() + 1e-12
    def br(lo, hi): m = (f >= lo) & (f < hi); return float(P[m].sum() / tot), float((f[m][:, None] * P[m]).sum() / (P[m].sum() + 1e-12))
    lows, mids, highs = br(0, 200), br(200, 5000), br(5000, sr / 2)
    vb = (f >= 300) & (f < 3400); vshare = P[vb].sum(0) / (P.sum(0) + 1e-12)
    pk = rms > np.percentile(rms, 85)
    # whistle / beep detector: sustained pure tones above 1.2 kHz
    fl = librosa.feature.spectral_flatness(S=S)[0]; pkf = f[np.argmax(S, 0)]; tonal = (fl < .02) & (pkf > 1200) & (rms > .08 * rms.max())
    wh = []; i = 0
    while i < len(tonal):
        if tonal[i]:
            j = i
            while j + 1 < len(tonal) and tonal[j + 1] and abs(pkf[j + 1] - pkf[i]) < 120: j += 1
            if t[j] - t[i] >= .25: wh.append((round(float(t[i]), 2), round(float(t[j] - t[i]), 2), int(np.median(pkf[i:j + 1]))))
            i = j + 1
        else: i += 1
    # vocals (crude): pitched energy 200-1000 Hz with pitch wobble
    try:
        f0, vf, _ = librosa.pyin(yh[:sr * 60], fmin=150, fmax=900, sr=sr, frame_length=2048)
        v = f0[vf]; wob = float(np.nanmean(np.abs(np.diff(librosa.hz_to_midi(v))) > .3)) if len(v) > 50 else 0.0; vocal = round(float(np.mean(vf)) * wob, 2)
    except Exception: vocal = None
    # beds and swells
    sm = np.convolve(db, np.ones(3) / 3, 'same'); beds = []
    for L in (8, 12):   # 32 s / 48 s windows (4 s units)
        for k in range(0, max(1, len(sm) - L)):
            seg = sm[k:k + L]; beds.append((float(np.std(seg)) + abs(float(np.mean(seg)) + 9) * .3, win[k][0], win[min(len(win) - 1, k + L - 1)][0] + 4, round(float(np.mean(seg)), 1)))
    beds = sorted(beds)[:3]; swells = sorted(range(1, len(db)), key=lambda k: db[k - 1] - db[k])[:3]
    return {
        'file': os.path.basename(path), 'folder': os.path.basename(os.path.dirname(path)), 'duration': round(dur, 1),
        'A': { 'bpm': round(tempo, 1), 'beats': len(bt), 'first_beats': [round(float(x), 2) for x in bt[:8]], 'onsets': len(on), 'key': key, 'key_conf': kconf },
        'B': { 'sections': [[round(a, 1), round(b, 1), l] for a, b, l in secs], 'novelty_bounds': bounds, 'energy_db_4s': [round(d, 1) for d in db], 'curve': curve },
        'C': { 'lows': [round(lows[0], 3), int(lows[1])], 'mids': [round(mids[0], 3), int(mids[1])], 'highs': [round(highs[0], 3), int(highs[1])],
               'percussive_share': round(float(np.sum(yp ** 2) / (np.sum(y ** 2) + 1e-12)), 2) },
        'voice_band_share': round(float(vshare.mean()), 2), 'voice_band_at_peaks': round(float(vshare[pk].mean()), 2),
        'whistle_events': wh[:20], 'whistle_count': len(wh), 'vocal_score': vocal,
        'bed_spans': [[round(a, 1), round(b, 1), m] for _, a, b, m in beds], 'swells_at': [round(win[k][0], 1) for k in swells],
    }

if __name__ == '__main__':
    args = [a for a in sys.argv[1:] if not a.startswith('--')]; out = sys.argv[sys.argv.index('--json') + 1] if '--json' in sys.argv else None
    md = sys.argv[sys.argv.index('--md') + 1] if '--md' in sys.argv else None
    files = []
    for a in args:
        if a in (out, md): continue
        files += sorted(glob.glob(os.path.join(a, '**', '*.*'), recursive=True)) if os.path.isdir(a) else [a]
    files = [f for f in files if f.lower().endswith(('.mp3', '.wav', '.flac', '.ogg', '.m4a'))]
    R = []
    for f in files:
        r = analyse(f); R.append(r)
        print(f"{r['file'][:44]:44} {r['duration']:6.1f}s {r['A']['bpm']:6.1f} bpm {r['A']['key']:9} voice {r['voice_band_share']:.2f}/{r['voice_band_at_peaks']:.2f} whistles {r['whistle_count']:2} vocal {r['vocal_score']} perc {r['C']['percussive_share']}", flush=True)
    if out: json.dump(R, open(out, 'w'), indent=1)
    if md:
        with open(md, 'w') as h:
            h.write('# Music parts (ListenIdentifyParts)\n\n')
            for r in R:
                h.write(f"## {r['file']}  ({r['folder']})\n{r['duration']} s · {r['A']['bpm']} bpm · {r['A']['key']} (conf {r['A']['key_conf']}) · percussive {r['C']['percussive_share']} · voice-band {r['voice_band_share']} (peaks {r['voice_band_at_peaks']}) · whistles {r['whistle_count']} · vocal {r['vocal_score']}\n\n")
                h.write('| start | end | section |\n|---|---|---|\n' + ''.join(f'| {a} | {b} | {l} |\n' for a, b, l in r['B']['sections']))
                h.write(f"\nNovelty boundaries: {r['B']['novelty_bounds']} · calm beds: {r['bed_spans']} · swells at: {r['swells_at']}\n\n```\n{r['B']['curve']}\n```\n\n")
