"""Makes public/music.mp3: a soft, original tune for the home screen, from plain maths. No samples or recordings are used.
Needs numpy and ffmpeg. Run: python3 scripts/make-music.py"""
import subprocess
import numpy as np

RATE, BEAT = 32000, 60 / 76
rng = np.random.default_rng(7)
# Notes of the pentatonic scale that Mohanam and Bhoopali share: Sa Re Ga Pa Dha.
SCALE = [0, 2, 4, 7, 9]
def pitch(step): return 261.63 * 2 ** ((SCALE[step % 5] + 12 * (step // 5)) / 12)

# (scale step, beats). None is a rest. Two answering lines, then a turn, then home.
A = [(2, 1), (3, 1), (4, 1.5), (3, .5), (2, 1), (1, 1), (2, 2), (0, 1), (1, 1), (2, 1.5), (1, .5), (0, 2), (None, 2)]
B = [(4, 1), (5, 1), (6, 1.5), (5, .5), (4, 1), (3, 1), (4, 2), (3, 1), (2, 1), (3, 1.5), (2, .5), (1, 2), (None, 2)]
C = [(5, 1.5), (4, .5), (3, 2), (4, 1.5), (3, .5), (2, 2), (3, 1), (2, 1), (1, 1), (2, 1), (0, 2), (None, 2)]
TUNE = A + B + A[:7] + [(3, 1), (2, 1), (1, 1.5), (1, .5), (0, 2), (None, 2)] + C
ROOTS = [0, 2, 0, 1, 3, 2, 3, 1, 0, 2, 0, 0, 3, 1, 2, 0]  # One for each 4 beats.

total = int(RATE * BEAT * 4 * len(ROOTS)) + RATE * 3
mix = np.zeros(total)

def pluck(freq, seconds, bright=.5):
    """A plucked string: a burst of noise that loops through a soft filter."""
    size = int(RATE / freq)
    line = rng.uniform(-1, 1, size)
    for _ in range(3): line = (line + np.roll(line, 1)) / 2
    out = np.empty(int(RATE * seconds * 1.05))
    for at in range(0, len(out), size):
        part = line[:len(out) - at]
        out[at:at + len(part)] = part
        line = .996 * (bright * line + (1 - bright) * np.roll(line, 1))
    # The loop is a whole number of samples, and its filter adds a part of one, so it is stretched to the exact pitch.
    out = np.interp(np.arange(int(RATE * seconds)) * (size + 1 - bright) * freq / RATE, np.arange(len(out)), out)
    return out / (np.abs(out).max() + 1e-9)

def flute(freq, seconds):
    t = np.arange(int(RATE * seconds)) / RATE
    phase = 2 * np.pi * freq * t + .8 * np.sin(2 * np.pi * 4.6 * t) * np.clip(t - .25, 0, .5)
    shape = np.clip(t / .16, 0, 1) * np.clip((seconds - t) / .35, 0, 1)
    return (np.sin(phase) + .16 * np.sin(2 * phase)) * shape

def add(sound, beat, level):
    at = int(RATE * BEAT * beat)
    end = min(total, at + len(sound))
    mix[at:end] += level * sound[:end - at]

beat = 0
for step, beats in TUNE:
    if step is not None:
        add(pluck(pitch(step), 2.4), beat, .34)
        if beats >= 1.5: add(flute(pitch(step), beats * BEAT + .3), beat, .07)
    beat += beats
assert beat == 4 * len(ROOTS), beat
for bar, root in enumerate(ROOTS):
    for n, up in enumerate([0, 2, 5, 2]):
        add(pluck(pitch(root + up) / 2, 2.8, .35), bar * 4 + n, .17 if n else .22)

# A little room, then gentle ends so it can loop.
for delay, level in [(.11, .22), (.19, .16), (.31, .1)]:
    d = int(RATE * delay); mix[d:] += level * mix[:-d].copy()
fade = int(RATE * 1.5)
mix[-fade:] *= np.linspace(1, 0, fade)
mix *= .6 / np.abs(mix).max()
subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-f", "s16le", "-ar", str(RATE), "-ac", "1", "-i", "-", "-b:a", "64k", "-map_metadata", "-1", "public/music.mp3"],
               input=(mix * 32767).astype("<i2").tobytes(), check=True)
