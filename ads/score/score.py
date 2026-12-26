# Scores a film of the cut with sampled instruments. The music follows the picture: it is
# tense while the problem is on, turns when Fistronek answers, marks the punchline and is
# calm under the ending; where red or green appears on the stage, an instrument marks it.
#
#   SOUNDFONT=GeneralUser-GS.sf2 python3 ads/score/score.py <film.mp4> film|role|retry <out.wav> [effects.wav]
#
# The instruments are a General MIDI SoundFont, named by SOUNDFONT; the films in review were
# played with GeneralUser GS. The player is tinysoundfont (pip install --no-deps tinysoundfont:
# its playback dependency is not needed to render).
import os, subprocess, sys, tempfile, wave
import numpy as np
import tinysoundfont

SR = 48000
SOUNDFONT = os.environ.get("SOUNDFONT", os.path.join(os.path.dirname(os.path.abspath(__file__)), "GeneralUser-GS.sf2"))

# name: (bank, preset, gain in dB when mixed, how much of it goes to the room)
BAND = {
    "drums": (128, 0, 0.0, 0.07),
    "bass": (0, 33, -1.0, 0.0),
    "piano": (0, 0, -3.0, 0.16),
    "guitar": (0, 28, -3.0, 0.1),
    "pad": (0, 49, -3.0, 0.3),
    "pizz": (0, 45, 3.0, 0.25),
    "tremolo": (0, 44, 4.0, 0.3),
    "low": (0, 43, -2.0, 0.15),
    "glock": (0, 9, -3.0, 0.3),
    "marimba": (0, 12, -2.0, 0.2),
    "harp": (0, 46, -2.0, 0.3),
    "timpani": (0, 47, -5.0, 0.25),
    "bassoon": (0, 70, 2.0, 0.22),
}
KICK, STICK, SNARE, HAT, OPEN, CRASH, SPLASH, TAMB, BLOCK_HI, BLOCK_LO, TOM_LO, TOM_MID, TOM_HI, TRIANGLE = 36, 37, 38, 42, 46, 49, 55, 54, 76, 77, 45, 47, 50, 81

NOTE = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}


def n(name):
    """'C4' -> 60, 'G#3' -> 56"""
    step = NOTE[name[0]] + (1 if "#" in name else 0)
    return 12 * (int(name[-1]) + 1) + step


# a chord: its bass note and its three notes around middle C
CHORD = {
    "C": (n("C2"), [n("C4"), n("E4"), n("G4")]),
    "G": (n("G2"), [n("B3"), n("D4"), n("G4")]),
    "Am": (n("A2"), [n("C4"), n("E4"), n("A4")]),
    "F": (n("F2"), [n("C4"), n("F4"), n("A4")]),
    "E": (n("E2"), [n("B3"), n("E4"), n("G#4")]),
}


class Score:
    def __init__(self, seconds):
        self.seconds = seconds
        self.events = {name: [] for name in BAND}

    def note(self, who, t, dur, key, vel):
        if t < 0 or t >= self.seconds:
            return
        self.events[who].append((t, 1, key, int(max(1, min(127, vel)))))
        self.events[who].append((min(self.seconds, t + dur), 0, key, 0))

    def hit(self, t, key, vel):
        self.note("drums", t, 0.3, key, vel)

    def bend(self, who, t, value):
        self.events[who].append((t, 2, value, 0))

    def stem(self, synth, sfid, who):
        bank, preset, _, _ = BAND[who]
        synth.notes_off(0)
        synth.sounds_off(0)
        synth.program_select(0, sfid, bank, preset, bank == 128)
        synth.pitchbend(0, 8192)
        total = int(self.seconds * SR)
        out = np.zeros((total, 2), np.float32)
        at = 0
        # a key struck again while it still sounds: the earlier note ends there, or its end
        # would cut the later one short
        ons = sorted(e for e in self.events[who] if e[1] == 1)
        offs = sorted(e for e in self.events[who] if e[1] == 0)
        events = [e for e in self.events[who] if e[1] == 2]
        pending = {}
        for t, _, key, vel in ons:
            pending.setdefault(key, []).append([t, vel, None])
        for t, _, key, _ in offs:  # each end belongs to the earliest start of its key that has none yet
            for note in pending.get(key, []):
                if note[2] is None and note[0] <= t:
                    note[2] = t
                    break
        for key, notes in pending.items():
            for i, (t, vel, end) in enumerate(notes):
                end = self.seconds if end is None else end
                if i + 1 < len(notes):
                    end = min(end, notes[i + 1][0])
                events += [(t, 1, key, vel), (end, 0, key, 0)]
        # note-offs before note-ons at the same time, so a repeated note sounds again
        for t, kind, a, b in sorted(events, key=lambda e: (e[0], e[1] != 0)):
            upto = min(total, int(t * SR))
            if upto > at:
                out[at:upto] = np.frombuffer(bytes(synth.generate(upto - at)), np.float32).reshape(-1, 2)
                at = upto
            if kind == 1:
                synth.noteon(0, a, b)
            elif kind == 0:
                synth.noteoff(0, a)
            else:
                synth.pitchbend(0, a)
        if total > at:
            out[at:] = np.frombuffer(bytes(synth.generate(total - at)), np.float32).reshape(-1, 2)
        return out

    def render(self):
        synth = tinysoundfont.Synth(samplerate=SR)
        sfid = synth.sfload(SOUNDFONT)
        return {who: self.stem(synth, sfid, who) for who in BAND if self.events[who]}


# ---- what the picture shows --------------------------------------------------------------

def colour_events(video, first, last, fps=30):
    """Times in seconds where red, and where green, appears on the stage between two frames."""
    w, h = 160, 90
    raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", video, "-vf", f"select='between(n,{first},{last})',scale={w}:{h}",
                          "-vsync", "0", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True).stdout
    frames = np.frombuffer(raw, np.uint8).reshape(-1, h, w, 3)[:, : int(h * 0.76)].astype(np.int16)  # without the caption bar
    r, g, b = frames[..., 0], frames[..., 1], frames[..., 2]
    series = {"red": ((r > 170) & (g < 120) & (b < 120)).mean(axis=(1, 2)), "green": ((g > 140) & (r < 150) & (b < 170) & (g - r > 40)).mean(axis=(1, 2))}
    found = {}
    for name, s in series.items():
        rise = s[4:] - s[:-4]  # what four frames added
        need = max(0.0015, 0.3 * (s.max() - s.min()))
        times, f = [], 0
        while f < len(rise):
            if rise[f] > need:
                peak = f + int(np.argmax(rise[f : f + 8]))
                times.append((first + peak + 2) / fps)
                f = peak + 15  # at most one every half second
            else:
                f += 1
        found[name] = times
    return found


# ---- the sections ---------------------------------------------------------------------------

def sting(s, t):
    """The title: a harp runs up, a bell on top, strings under it."""
    for i, key in enumerate(["C3", "G3", "C4", "E4", "G4", "C5"]):
        s.note("harp", t + 0.125 * i, 1.2, n(key), 62 + 5 * i)
    s.note("glock", t + 0.75, 1.0, n("C6"), 70)
    for key in ("C3", "G3", "E4"):
        s.note("pad", t, 1.6, n(key), 46)


def tired(s, t):
    """The tired face: a bassoon sags, a bass plods."""
    s.note("bassoon", t, 0.65, n("E3"), 74)
    s.note("bassoon", t + 0.75, 0.95, n("D3"), 66)
    for i in range(8):  # the last note droops
        s.bend("bassoon", t + 1.25 + 0.05 * i, 8192 - 500 * (i + 1))
    s.bend("bassoon", t + 1.75, 8192)
    s.note("low", t, 0.7, n("A1"), 70)
    s.note("low", t + 1.0, 0.7, n("E1"), 64)


def tension(s, t0, t1, chords, beat, reds=()):
    """The problem: plucked strings tick over a held bass; a kettledrum where red appears.
    chords is [(from, name)]."""
    def chord_at(t):
        name = chords[0][1]
        for start, c in chords:
            if t >= start - 1e-6:
                name = c
        return CHORD[name]
    k = 0
    t = t0
    while t < t1 - 1e-6:
        root, notes = chord_at(t)
        figure = [root + 12, notes[1], notes[0], notes[1]]
        s.note("pizz", t, 0.2, figure[k % 4], 64 + (8 if k % 4 == 0 else 0))
        if k % 2 == 0:
            s.hit(t, BLOCK_HI if (k // 2) % 2 == 0 else BLOCK_LO, 92)
        k += 1
        t += beat / 2
    for i, (start, name) in enumerate(chords):
        end = chords[i + 1][0] if i + 1 < len(chords) else t1
        s.note("low", max(start, t0), min(end, t1) - max(start, t0), CHORD[name][0], 58)
    for t in reds:
        root, _ = chord_at(t)
        s.note("timpani", t, 0.9, root, 100)
        s.note("piano", t, 0.7, root - 12, 84)
        s.note("piano", t, 0.7, root, 76)


def build(s, t0, t1, name, beat, roll_from=None):
    """The moment before the answer: strings shake louder, drums roll, and all stops."""
    root, notes = CHORD[name]
    steps = int(round((t1 - t0) / (beat / 4)))
    for i in range(steps - 1):
        t = t0 + i * beat / 4
        p = i / max(1, steps - 2)
        for key in notes:
            s.note("tremolo", t, beat / 4, key + 12, 38 + 70 * p)
        if roll_from is None or t >= roll_from - 1e-6:
            s.hit(t, SNARE, 30 + 60 * p)
        if i % 2 == 0:
            s.note("timpani", t, beat / 2, root, 45 + 45 * p)


def groove(s, t0, bars, beat, punch=None, greens=(), fills=True):
    """The answer: a drum kit, a bass, piano chords, a muted guitar, strings, a marimba's hook.
    bars is the chord of each bar from t0; a bell where green appears; punch is the punchline."""
    step = beat / 4
    for b, name in enumerate(bars):
        root, notes = CHORD[name]
        at = lambda i: t0 + (b * 16 + i) * step
        if b == 0:
            s.hit(at(0), CRASH, 96)
        for i, vel in ((0, 108), (6, 84), (8, 100)) + (((14, 76),) if b % 2 else ()):
            s.hit(at(i), KICK, vel)
        for i in (4, 12):
            s.hit(at(i), SNARE, 98)
            s.hit(at(i), TAMB, 52)
        for i in range(0, 16, 2):
            s.hit(at(i), HAT, 78 if i % 4 == 2 else 58)
        if fills and b % 2 == 1:
            s.hit(at(14), OPEN, 66)
        for i, key in ((0, root), (3, root), (6, root + 7), (8, root), (11, root), (14, root + 12)):
            s.note("bass", at(i), 1.6 * step, key, 96 if i in (0, 8) else 84)
        for i in (0, 3, 6, 10, 12):
            for key in notes:
                s.note("piano", at(i), 0.4 if i == 0 else 0.22, key, 80 if i == 0 else 70)
        s.note("piano", at(0), 0.5, root + 12, 74)
        figure = [notes[2], notes[0] + 12, notes[1] + 12, notes[0] + 12]
        for i in range(16):
            s.note("guitar", at(i), step * 0.9, figure[i % 4], 62 if i % 4 == 0 else 48)
        for key in notes:
            s.note("pad", at(0), 16 * step, key, 44)
        for i, key in enumerate((notes[1] + 12, notes[2] + 12, notes[0] + 24, notes[2] + 12)):
            s.note("marimba", at(2 * i), 0.3, key, 70)
    end = t0 + len(bars) * 16 * step
    if punch is not None and t0 <= punch < end:
        s.hit(punch, SPLASH, 84)
        s.note("piano", punch, 0.6, n("C5"), 88)
        s.note("piano", punch, 0.6, n("C6"), 84)
    for k, t in enumerate(g for g in greens if t0 <= g < end):
        b = min(len(bars) - 1, int((t - t0) / (16 * step)))
        notes = CHORD[bars[b]][1]
        s.note("glock", t, 0.8, notes[k % 3] + 24, 86)
        s.hit(t, TRIANGLE, 58)


def relief(s, t, beat):
    """The relieved face: the drums let go and the piano walks down to the dominant."""
    for i in range(0, 8):
        s.hit(t + i * beat / 2, HAT, 44)
    s.hit(t, KICK, 80)
    s.note("bass", t, 2 * beat, CHORD["F"][0], 80)
    s.note("bass", t + 2 * beat, 4 * beat, CHORD["G"][0], 80)
    for key in CHORD["G"][1]:
        s.note("pad", t + 2 * beat, 4 * beat, key, 46)
        s.note("piano", t + 2 * beat, 1.6, key, 64)
    for i, key in enumerate(["A5", "G5", "F5", "E5", "D5"]):
        s.note("piano", t + i * beat, 0.6, n(key), 72 - 3 * i)


def calm(s, t0, beat, accent, last, end):
    """The ending: a piano's broken chords over strings, a bell as "engineering" becomes
    "your", and one last chord as the call appears. t0 is where C arrives."""
    shapes = {"C": ["C3", "G3", "D4", "E4", "G4", "E4", "D4", "G3"], "F": ["F3", "C4", "G4", "A4", "C5", "A4", "G4", "C4"], "G": ["G3", "D4", "A4", "B4", "D5", "B4", "A4", "D4"]}
    t = t0
    for name in ("C", "F", "G"):
        if t >= last - 1e-6:
            break
        length = min(8, int(round((last - t) / (beat / 2))))
        for i in range(length):
            s.note("piano", t + i * beat / 2, 0.9, n(shapes[name][i]), 78 if i == 0 else 68)
        root, notes = CHORD[name]
        for key in notes:
            s.note("pad", t, length * beat / 2, key, 50)
        s.note("bass", t, length * beat / 2, root, 72)
        t += length * beat / 2
    s.note("glock", accent, 1.0, n("A5"), 74)
    s.note("glock", accent + beat / 4, 1.2, n("C6"), 78)
    for i in range(4):  # a cymbal swells into the last chord
        s.hit(last - (4 - i) * beat / 4, CRASH, 24 + 9 * i)
    s.hit(last, CRASH, 66)
    for key, vel in (("C2", 84), ("C3", 80), ("G3", 76), ("C4", 78), ("E4", 76), ("G4", 76), ("C5", 80)):
        s.note("piano", last, end - last, n(key), vel)
    for key in ("C3", "G3", "E4", "C5"):
        s.note("pad", last, end - last, n(key), 56)
    s.note("bass", last, end - last, n("C2"), 80)
    s.note("glock", last, 1.2, n("C6"), 72)
    s.note("glock", last + beat / 4, 1.2, n("E6"), 66)


# ---- the films ------------------------------------------------------------------------------

def near(t, grid, origin=0.0):
    return origin + round((t - origin) / grid) * grid


def spaced(times, gap=0.9):
    """The times at least a gap apart: a scene that flashes red five times gets three drums, not five."""
    kept = []
    for t in sorted(times):
        if not kept or t - kept[-1] >= gap:
            kept.append(t)
    return kept


def film(video):
    """A solution film, 26.6 s: title 0-2, tired 2-3.8, problem 3.8-8.2, panic 8.2-9,
    answer 9-16, relief 16-18.5, ending 18.5-26.6. 120 beats a minute."""
    beat, sixteenth = 0.5, 0.125
    s = Score(26.6)
    problem = colour_events(video, 117, 243)
    answer = colour_events(video, 276, 478)
    sting(s, 0.25)
    tired(s, 2.0)
    reds = spaced({near(t, sixteenth) for t in problem["red"] if 4.0 <= near(t, sixteenth) < 8.0})
    tension(s, 4.0, 8.0, [(4.0, "Am"), (5.0, "F"), (7.0, "E")], beat, reds)
    build(s, 7.0, 9.0, "E", beat, roll_from=8.25)
    greens = spaced({near(t, sixteenth) for t in answer["green"]})
    groove(s, 9.0, ["C", "G", "Am", "F"], beat, punch=11.75, greens=[g for g in greens if g < 16.0])
    # the relieved face takes the second half of the last bar: clear what the groove put there
    for who in s.events:
        s.events[who] = [e for e in s.events[who] if not (16.0 - 1e-6 <= e[0] < 17.0 and e[1] == 1)]
    relief(s, 16.0, beat)
    calm(s, 19.0, beat, accent=22.5, last=25.0, end=26.6)
    return s, {"red": reds, "green": greens}


def role(video):
    """A role film, 22.6 s: title 0-2.5, its Monday 2.5-6.5, answer 6.5-14.5, ending 14.5-22.6."""
    beat, sixteenth = 0.5, 0.125
    s = Score(22.6)
    monday = colour_events(video, 78, 192)
    answer = colour_events(video, 200, 432)
    sting(s, 0.25)
    reds = spaced({near(t, sixteenth) for t in monday["red"] if 2.5 <= near(t, sixteenth) < 5.5})
    tension(s, 2.5, 5.5, [(2.5, "Am"), (4.5, "E")], beat, reds)
    build(s, 4.5, 6.5, "E", beat, roll_from=5.5)
    greens = spaced({near(t, sixteenth) for t in answer["green"]})
    groove(s, 6.5, ["C", "G", "Am", "F"], beat, punch=10.625, greens=greens)
    calm(s, 14.5, beat, accent=18.5, last=20.5, end=22.6)
    return s, {"red": reds, "green": greens}


def retry():
    """The teaser, a loop of 23.5 s in twelve bars: failed, re-run, failed, re-run, passed;
    Flaky peeks out; Fistronek flies in and lifts the checkbox; the card says why; "Assured",
    "not assumed."."""
    bar = 23.5 / 12
    beat, step = bar / 4, bar / 16
    T = lambda b, i=0: b * bar + i * step
    s = Score(23.5)
    # the retry gag: failed at 0.05 and 2.47, clicks at 2.0 and 3.35, passed at 3.87
    tension(s, 0.0, T(2), [(0.0, "Am")], beat, reds=[0.0, T(1, 4)])
    s.hit(T(1, 0), STICK, 84)
    s.hit(T(1, 11), STICK, 84)
    s.note("glock", T(2), 0.9, n("C6"), 80)  # passed: bright, but not home
    s.note("glock", T(2, 1), 0.9, n("E6"), 72)
    # Flaky behind the checkbox: a bassoon on tiptoe
    for b, name in ((2, "F"), (3, "E")):
        root, notes = CHORD[name]
        for i, key in enumerate((root + 12, notes[0] - 12, notes[1] - 12, notes[0] - 12)):
            s.note("bassoon", T(b, 4 * i), 0.16, key, 70)
            s.note("pizz", T(b, 4 * i + 2), 0.2, notes[i % 3], 58)
        for i in range(4):
            s.hit(T(b, 4 * i), BLOCK_HI if i % 2 == 0 else BLOCK_LO, 92)
        s.note("low", T(b), bar, root, 56)
    # Fistronek flies in at 8.5: a harp runs up under him
    tension(s, T(4), T(4, 5), [(T(4), "Am")], beat)
    run = ["A3", "C4", "D4", "E4", "G4", "A4", "C5", "D5", "E5", "G5", "A5", "C6"]
    for i, key in enumerate(run):
        s.note("harp", 8.5 + i * 0.09, 0.8, n(key), 60 + 3 * i)
    # he lifts the checkbox from 9.7 and the tape goes up at 10.75: strings climb, drums roll
    for i, key in enumerate(["G4", "A4", "B4", "C5", "D5"]):
        s.note("tremolo", T(5, 2 * i), 2 * step, n(key), 60 + 8 * i)
        s.note("tremolo", T(5, 2 * i), 2 * step, n(key) - 12, 56 + 8 * i)
    s.note("low", T(5), 10 * step, CHORD["G"][0], 60)
    s.hit(T(5, 8), SNARE, 108)
    s.hit(T(5, 8), TOM_LO, 100)
    for i in range(10, 15):
        s.hit(T(5, i), SNARE, 50 + 12 * (i - 10))
        s.note("timpani", T(5, i), step, CHORD["G"][0], 60 + 10 * (i - 10))
    # the card says why: the band comes in; a bell for the test's name and for the reason
    groove(s, T(6), ["C", "G", "F"], beat, greens=[T(6, 10), T(7, 2)], fills=False)
    # the lockup; "Assured" at 18.7, "not assumed." at 20.4
    root, notes = CHORD["F"]
    for i, key in enumerate(["F3", "C4", "G4", "A4", "C5", "A4", "G4", "C4"]):
        s.note("piano", T(9, 2 * i), 0.9, n(key), 70)
    for key in notes:
        s.note("pad", T(9), bar, key, 50)
    s.note("bass", T(9), bar, root, 72)
    s.note("glock", T(9, 9), 1.0, n("A5"), 76)
    for key in CHORD["G"][1]:
        s.note("pad", T(10), 7 * step, key, 50)
        s.note("piano", T(10), 7 * step, key, 62)
    s.note("bass", T(10), 7 * step, CHORD["G"][0], 72)
    last = T(10, 7)
    for key, vel in (("C2", 84), ("C3", 80), ("G3", 76), ("C4", 78), ("E4", 76), ("G4", 76), ("C5", 80)):
        s.note("piano", last, 2.4, n(key), vel)
    for key in ("C3", "G3", "E4", "C5"):
        s.note("pad", last, 2.2, n(key), 56)
    s.note("bass", last, 2.2, n("C2"), 80)
    s.note("glock", last, 1.2, n("C6"), 74)
    s.note("glock", last + step, 1.2, n("E6"), 68)
    s.hit(last, CRASH, 60)
    return s, {}


# ---- the mix --------------------------------------------------------------------------------

def room(x, seconds=1.1, seed=7):
    """A room: the sound convolved with noise that dies away; nothing under 250 Hz comes back."""
    rng = np.random.default_rng(seed)
    length = int(seconds * 1.4 * SR)
    t = np.arange(length) / SR
    out = np.zeros_like(x)
    for ch in range(2):
        ir = rng.standard_normal(length) * np.exp(-6.9 * t / seconds)
        ir[: int(0.012 * SR)] = 0
        size = 1 << int(np.ceil(np.log2(len(x) + length)))
        spec = np.fft.rfft(x[:, ch], size) * np.fft.rfft(ir, size)
        f = np.fft.rfftfreq(size, 1 / SR)
        spec *= np.clip((f - 150) / 200, 0, 1) * np.clip((9000 - f) / 3000, 0, 1)
        out[:, ch] = np.fft.irfft(spec, size)[: len(x)]
    return out / np.sqrt((np.exp(-6.9 * t / seconds) ** 2).sum())


def mix(stems, fade=0.5):
    total = len(next(iter(stems.values())))
    dry, send = np.zeros((total, 2)), np.zeros((total, 2))
    for who, x in stems.items():
        gain = 10 ** (BAND[who][2] / 20)
        dry += x * gain
        send += x * gain * BAND[who][3]
    out = dry + room(send)
    tail = int(fade * SR)
    out[-tail:] *= np.linspace(1, 0, tail)[:, None] ** 2
    return out


def lufs(x):
    """Integrated loudness, measured by ffmpeg."""
    with tempfile.TemporaryDirectory() as folder:
        path = os.path.join(folder, "measure.wav")
        save(path, x)
        text = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", path, "-af", "ebur128=framelog=quiet", "-f", "null", "-"], capture_output=True, text=True).stderr
    return float(text.split("Integrated loudness:")[1].split("I:")[1].split("LUFS")[0])


def save(path, x):
    data = (np.clip(x, -1, 1) * 32767).astype("<i2")
    with wave.open(path, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(data.tobytes())


def load(path):
    with wave.open(path) as w:
        return np.frombuffer(w.readframes(w.getnframes()), "<i2").reshape(-1, 2).astype(np.float64) / 32768


def master(music, effects=None, target=-16.2, under=0.25):
    """The music at its loudness, the effects under it, and a soft ceiling."""
    music = music * 10 ** ((target - lufs(music)) / 20)
    out = music if effects is None else music + effects[: len(music)] * under
    return limit(out)


def limit(x, ceiling=0.78, window=0.008):
    """Turns the loudest moments down, a few milliseconds ahead of them, so nothing passes the ceiling."""
    w = int(window * SR)
    gain = np.minimum(1.0, ceiling / np.maximum(1e-9, np.abs(x).max(axis=1)))
    padded = np.concatenate([np.ones(w), gain, np.ones(w)])
    lowest = np.lib.stride_tricks.sliding_window_view(padded, 2 * w + 1).min(axis=1)  # the lowest gain within the window
    smooth = np.convolve(np.concatenate([np.ones(w), lowest, np.ones(w)]), np.ones(2 * w + 1) / (2 * w + 1), "valid")
    return x * np.minimum(smooth, lowest)[:, None]


if __name__ == "__main__":
    video, kind, out = sys.argv[1:4]
    effects = load(sys.argv[4]) if len(sys.argv) > 4 else None
    score, found = retry() if kind == "retry" else (film(video) if kind == "film" else role(video))
    stems = score.render()
    save(out, master(mix(stems), effects))
    print(out, {k: [round(t, 3) for t in v] for k, v in found.items()})
