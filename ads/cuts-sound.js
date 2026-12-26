// The cut's sound: music under the whole film and, quieter, an effect for what happens on
// the stage. Every sound is made here from sines and noise; there is no recording and no
// library sound.
//
//   const { wav } = require("./cuts-sound");
//   fs.writeFileSync("flaky.wav", wav(cueList, seconds));
//
// cueList is what cues() of cuts.js returns: [[sound, time in seconds, ...arguments]].
const SR = 48000,
  TAU = Math.PI * 2,
  // how loud the effects are without music, and how much quieter they are under it
  LEVEL = 1.6,
  UNDER = 0.25;

// the notes the pitched effects use, all of C major, the music's key; where an effect plays
// several notes they are a sixteenth of the music apart
const N = { C3: 130.81, F3: 174.61, G3: 196.0, A3: 220.0, C4: 261.63, D4: 293.66, E4: 329.63, G4: 392.0, A4: 440.0,
  C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880.0, C6: 1046.5, E6: 1318.51 };

// a deterministic noise, so that a film renders the same twice
function noise(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 2147483648 - 1;
  };
}

function track(cueList, seconds) {
  const n = Math.ceil(seconds * SR);
  // the effects, the drums, and the music's notes, which give way to each kick; and what echoes
  const dry = new Float32Array(n),
    drum = new Float32Array(n),
    tone = new Float32Array(n),
    send = new Float32Array(n),
    kicks = [];
  const effects = LEVEL * (cueList.some(([name]) => name === "music") ? UNDER : 1);
  // adds a sound to a bus: from t0 for len seconds, fn(t) is its sample, wet how much of it echoes
  // the music's style sets how loud its buses are and how far its notes give way to a kick
  let level = 1,
    pump = 0.5;
  const add = (bus, t0, len, gain, wet, fn) => {
    const a = Math.max(0, Math.round(t0 * SR)),
      m = Math.min(n - a, Math.round(len * SR));
    if (bus !== dry) gain *= level;
    for (let i = 0; i < m; i++) {
      const v = fn(i / SR) * gain;
      bus[a + i] += v;
      send[a + i] += v * wet;
    }
  };
  const put = (t0, len, gain, wet, fn) => add(dry, t0, len, gain * effects, wet, fn);
  const ad = (t, attack, decay) => Math.min(1, t / attack) * Math.exp(-Math.max(0, t - attack) / decay);
  const ar = (t, len, attack, release) => Math.max(0, Math.min(1, t / attack, (len - t) / release));
  const smooth = (x) => x * x * (3 - 2 * x);
  // a tone whose pitch moves from f0 to f1; shape adds a third harmonic
  const glide = (t0, f0, f1, len, gain, wet, envelope, shape = 0, vibrato = 0) => {
    let phase = 0;
    put(t0, len, gain, wet, (t) => {
      const p = t / len;
      const f = f0 * Math.pow(f1 / f0, p) * (1 + vibrato * p * Math.sin(TAU * 5.2 * t));
      phase += (TAU * f) / SR;
      return (Math.sin(phase) + shape * Math.sin(3 * phase)) * envelope(t);
    });
  };
  // noise through a band that moves: fc(p) is its middle, p from 0 to 1
  const bandOn = (bus, t0, len, gain, wet, fc, q, envelope, seed) => {
    const rnd = noise(seed);
    let low = 0,
      mid = 0;
    add(bus, t0, len, gain, wet, (t) => {
      const f = 2 * Math.sin((Math.PI * Math.min(7000, fc(t / len))) / SR);
      low += f * mid;
      const high = rnd() - low - q * mid;
      mid += f * high;
      return mid * envelope(t);
    });
  };
  const band = (t0, len, gain, wet, fc, q, envelope, seed) => bandOn(dry, t0, len, gain * effects, wet, fc, q, envelope, seed);
  // noise with its low part taken away
  const hiss = (t0, len, gain, wet, envelope, seed) => {
    const rnd = noise(seed);
    let a = 0,
      b = 0;
    add(drum, t0, len, gain, wet, (t) => {
      const v = rnd();
      a += 0.45 * (v - a);
      const high = v - a;
      b += 0.45 * (high - b);
      return (high - b) * envelope(t);
    });
  };

  // The band: each plays one hit or one note.
  const play = {
    kick(t, g = 1) {
      kicks.push(t);
      let phase = 0;
      add(drum, t, 0.3, 0.4 * g, 0, (x) => {
        phase += (TAU * (56 + 150 * Math.exp(-x / 0.03))) / SR;
        return Math.sin(phase) * Math.exp(-x / 0.13);
      });
      // its click, which a small speaker plays when it cannot play the rest
      bandOn(drum, t, 0.03, 0.5 * g, 0, () => 2800, 0.9, (x) => Math.exp(-x / 0.004), 37);
    },
    clap(t, g = 1) {
      const hits = (x) => Math.max(Math.exp(-x / 0.008), x > 0.011 ? Math.exp(-(x - 0.011) / 0.008) : 0, x > 0.022 ? Math.exp(-(x - 0.022) / 0.09) : 0);
      bandOn(drum, t, 0.4, 0.34 * g, 0.25, () => 1500, 0.9, hits, 41 + Math.round(t * 997));
    },
    snare(t, g = 1) {
      bandOn(drum, t, 0.25, 0.26 * g, 0.2, () => 2100, 0.7, (x) => Math.exp(-x / 0.05), 43 + Math.round(t * 997));
      add(drum, t, 0.12, 0.1 * g, 0, (x) => Math.sin(TAU * 190 * x) * Math.exp(-x / 0.03));
    },
    hat(t, g = 1, open = false) {
      const decay = open ? 0.085 : 0.02;
      hiss(t, decay * 6, 0.3 * g, 0.1, (x) => Math.exp(-x / decay), 47 + Math.round(t * 997));
    },
    crash(t, g = 1) {
      hiss(t, 2.4, 0.16 * g, 0.3, (x) => Math.min(1, x / 0.004) * Math.exp(-x / 0.55), 53);
    },
    // noise that climbs into what comes next
    riser(t, len, g = 1) {
      bandOn(drum, t, len, 0.2 * g, 0.2, (p) => 500 * Math.pow(10, p), 0.5, (x) => (x / len) ** 2, 59);
    },
    swell(t, len, g = 1) {
      hiss(t, len, 0.09 * g, 0.2, (x) => (x / len) ** 3, 61);
    },
    // a bass note; bright is how fast it loses its edge
    bass(t, f, len, g = 1, bright = 9) {
      add(tone, t, len + 0.04, 0.15 * g, 0.03, (x) => {
        let v = 0;
        for (let k = 1; k <= 8; k++) v += (Math.sin(TAU * f * k * x) / k) * Math.exp(-x * (k - 1) * bright);
        // pushed a little, so that it has overtones a small speaker can play
        return Math.tanh(1.6 * v) * ar(x, len + 0.04, 0.004, 0.04) * Math.exp(-x / 0.7);
      });
    },
    // a plucked note
    pluck(t, f, g = 1, bright = 10, decay = 0.18) {
      add(tone, t, Math.min(1.8, decay * 6), 0.085 * g, 0.3, (x) => {
        let v = 0;
        for (let k = 1; k <= 8; k++) v += (Math.sin(TAU * f * k * x + k) / k) * Math.exp(-x * (k - 1) * bright);
        return v * ad(x, 0.003, decay);
      });
    },
  };
  Object.assign(play, {
    // a wooden bar: a xylophone
    mallet(t, f, g = 1, decay = 0.2) {
      for (const [ratio, amp, d] of [[1, 1, decay], [3, 0.4, decay * 0.4], [6.2, 0.2, decay * 0.2]])
        add(tone, t, Math.min(1.5, d * 7), 0.1 * g * amp, 0.3, (x) => Math.sin(TAU * f * ratio * x) * ad(x, 0.002, d));
    },
    block(t, f = 880, g = 1) {
      add(drum, t, 0.12, 0.2 * g, 0.15, (x) => (Math.sin(TAU * f * x) + 0.4 * Math.sin(TAU * f * 2.4 * x)) * ad(x, 0.001, 0.018));
    },
    shaker(t, g = 1) {
      hiss(t, 0.12, 0.12 * g, 0.05, (x) => Math.min(1, x / 0.006) * Math.exp(-x / 0.025), 67 + Math.round(t * 997));
    },
    tom(t, f, g = 1) {
      let phase = 0;
      add(drum, t, 0.4, 0.3 * g, 0.15, (x) => {
        phase += (TAU * f * (0.75 + 0.25 * Math.exp(-x / 0.05))) / SR;
        return Math.sin(phase) * Math.exp(-x / 0.11);
      });
    },
    // a round, short bass note: a tuba, or a plucked double bass
    tuba(t, f, len, g = 1) {
      add(tone, t, len + 0.06, 0.2 * g, 0.05, (x) => {
        const v = Math.sin(TAU * f * x) + 0.5 * Math.sin(TAU * 2 * f * x) + 0.25 * Math.sin(TAU * 3 * f * x) + 0.1 * Math.sin(TAU * 4 * f * x);
        return v * ar(x, len + 0.06, 0.012, 0.05) * Math.exp(-x / 0.35);
      });
    },
    // an electric piano
    keys(t, f, g = 1, decay = 0.9) {
      add(tone, t, Math.min(2.5, decay * 4), 0.06 * g, 0.4, (x) => {
        const v = Math.sin(TAU * f * x) + 0.3 * Math.sin(TAU * 2 * f * x) * Math.exp(-x / 0.3) + 0.25 * Math.sin(TAU * 4 * f * x) * Math.exp(-x / 0.06);
        return v * ad(x, 0.004, decay);
      });
    },
    // a soft held bass
    sub(t, f, len, g = 1) {
      add(tone, t, len, 0.085 * g, 0.03, (x) => (Math.sin(TAU * f * x) + 0.6 * Math.sin(TAU * 2 * f * x) + 0.3 * Math.sin(TAU * 3 * f * x)) * smooth(ar(x, len, 0.02, 0.1)));
    },
    // a high clear note that comes back, fainter, a dotted eighth later and once more
    ping(t, f, step, g = 1) {
      [1, 0.45, 0.2].forEach((echo, i) =>
        add(tone, t + 3 * step * i, 1.2, 0.07 * g * echo, 0.5, (x) => (Math.sin(TAU * f * x) + 0.15 * Math.sin(TAU * 3 * f * x)) * ad(x, 0.003, 0.3)),
      );
    },
    // a whistle that slides up
    slide(t, f0, f1, len, g = 1) {
      let phase = 0;
      add(tone, t, len, 0.07 * g, 0.3, (x) => {
        const p = x / len;
        phase += (TAU * f0 * Math.pow(f1 / f0, p * p) * (1 + 0.01 * Math.sin(TAU * 6 * x))) / SR;
        return Math.sin(phase) * smooth(ar(x, len, 0.05, 0.05));
      });
    },
  });
  // the chords: the bass note, then the three notes of the chord
  const CHORD = { C: [65.41, 261.63, 329.63, 392.0], G: [98.0, 246.94, 293.66, 392.0], Am: [110.0, 261.63, 329.63, 440.0], F: [87.31, 261.63, 349.23, 440.0] };
  // the riff bass and chords share: three, three and two sixteenths, twice a bar
  const RIFF = [0, 3, 6, 8, 11, 14];

  const sounds = {
    // a bar struck with a soft mallet
    note(t, f = N.E5, gain = 0.14, len = 1.5) {
      for (const [ratio, amp, decay] of [[1, 1, 0.5], [2.76, 0.26, 0.2], [5.4, 0.1, 0.09]])
        put(t, len, gain * amp, 0.55, (x) => Math.sin(TAU * f * ratio * x) * ad(x, 0.003, decay));
    },
    // something went wrong: two short low notes a semitone apart
    buzz(t, gain = 0.2) {
      for (const start of [0, 0.19])
        put(t + start, 0.15, gain, 0.12, (x) => {
          let v = 0;
          for (let k = 1; k <= 6; k++) v += (Math.sin(TAU * 155 * k * x) + Math.sin(TAU * 164.5 * k * x)) / k;
          return Math.tanh(0.7 * v) * ar(x, 0.15, 0.006, 0.03);
        });
    },
    // a mouse button
    click(t, gain = 0.14) {
      band(t, 0.03, gain * 2.2, 0.1, () => 3600, 0.8, (x) => Math.exp(-x / 0.004), 7);
      put(t, 0.05, gain * 0.5, 0.1, (x) => Math.sin(TAU * 1900 * x) * Math.exp(-x / 0.006));
      put(t, 0.08, gain * 0.6, 0.1, (x) => Math.sin(TAU * 240 * x) * Math.exp(-x / 0.018));
    },
    // something lands or is stamped
    thud(t, gain = 0.26) {
      glide(t, 150, 55, 0.2, gain, 0.15, (x) => ad(x, 0.002, 0.06));
      band(t, 0.04, gain * 1.2, 0.15, () => 900, 1.2, (x) => Math.exp(-x / 0.008), 11);
    },
    // Fištrónek arrives
    whoosh(t, gain = 0.13, len = 0.62) {
      band(t, len, gain * 2.4, 0.3, (p) => 320 * Math.pow(9, Math.min(1, p / 0.7)), 0.6, (x) => Math.pow(Math.sin(Math.PI * Math.min(1, x / len)), 1.5), 23);
    },
    // a line appears
    tick(t, f = N.E6, gain = 0.12) {
      put(t, 0.22, gain, 0.35, (x) => (Math.sin(TAU * f * x) + 0.2 * Math.sin(TAU * 2 * f * x)) * ad(x, 0.002, 0.04));
    },
    // a run passed
    ding(t, gain = 0.16) {
      sounds.note(t, N.E6, gain, 0.9);
    },
    // the answer is there: two notes up
    chime(t, gain = 0.2) {
      sounds.note(t, N.G5, gain * 0.85);
      sounds.note(t + 0.125, N.C6, gain);
    },
    // the tired face: a low note that sinks
    sigh(t, gain = 0.1) {
      glide(t, N.A3 * 1.06, N.F3, 1.4, gain, 0.4, (x) => smooth(ar(x, 1.4, 0.18, 0.55)), 0.12, 0.012);
    },
    // the face in panic: three quick notes up
    panic(t, gain = 0.11) {
      [880, 1046.5, 1244.5].forEach((f, i) =>
        put(t + 0.125 * i, 0.16, gain, 0.25, (x) => (Math.sin(TAU * f * x) + 0.3 * Math.sin(TAU * 3 * f * x)) * ad(x, 0.004, 0.05)),
      );
    },
    // the relieved face: a chord, one note after the other
    relief(t, gain = 0.12) {
      [N.C5, N.E5, N.G5, N.C6].forEach((f, i) => sounds.note(t + 0.125 * i, f, gain * (i === 3 ? 0.8 : 1), 1.6));
    },
    // Flaky is pleased with himself
    giggle(t, gain = 0.07) {
      [1900, 1700, 1900, 1600, 1400].forEach((f, i) => glide(t + 0.085 * i, f, f * 1.25, 0.05, gain, 0.2, (x) => ar(x, 0.05, 0.008, 0.02)));
    },
    // something is lifted
    rise(t, len = 0.9, gain = 0.07) {
      glide(t, N.E4, N.E5, len, gain, 0.35, (x) => smooth(ar(x, len, 0.12, 0.3)), 0.08);
    },
    // a held chord, quiet and slow
    pad(t, notes, len, gain = 0.02, attack = 1.1, release = 1.2) {
      notes.forEach((f, i) =>
        put(t, len, gain, 0.6, (x) => {
          const v = Math.sin(TAU * f * x) + 0.5 * Math.sin(TAU * f * 1.003 * x + i) + 0.18 * Math.sin(TAU * 2 * f * x) + 0.05 * Math.sin(TAU * 3 * f * x);
          return v * (1 + 0.08 * Math.sin(TAU * 0.23 * x + 2 * i)) * smooth(ar(x, len, attack, release));
        }),
      );
    },
    // in the series' ending, 8.1 s: a note as "engineering" becomes "your", one at the call
    ending(t) {
      sounds.note(t + 3.85, N.G5, 0.09, 2.2);
      sounds.note(t + 6.2, N.C6, 0.07, 1.8);
    },
    // on the teaser's last card: a note for "Assured", a higher one for "not assumed."
    assured(t) {
      sounds.note(t + 0.75, N.G5, 0.1, 2);
      sounds.note(t + 2.45, N.C6, 0.1, 2);
    },
    // The music, a bar at a time. bpm is its tempo, origin when its first bar starts, and
    // each bar says what it is and its chord: "verse:Am" is light, "build:G" climbs,
    // "drop:C" is the full band, "end:C" is one last chord that rings, "hold" lets it ring.
    // style is the band that plays it: one of STYLES.
    music(t, bpm, origin, bars, style = "drive") {
      const band = STYLES[style];
      if (!band) throw new Error(`cuts-sound: no style "${style}"`);
      level = band.level;
      pump = band.pump;
      const step = 60 / bpm / 4,
        seen = {};
      if (origin > 0.2) play.swell(t, origin);
      bars.forEach((spec, b) => {
        const [kind, name] = spec.split(":");
        if (kind === "hold") return;
        if (!band[kind]) throw new Error(`cuts-sound: no bar "${spec}"`);
        const at = (i) => t + origin + (b * 16 + i) * step,
          [root, ...notes] = CHORD[name];
        // n counts the bars of this kind so far; chord plucks the chord at a time
        const chord = (time, g, bright, decay) => notes.forEach((f) => play.pluck(time, f, g, bright, decay));
        band[kind]({ at, step, root, notes, chord, name, n: seen[kind] || 0 });
        seen[kind] = (seen[kind] || 0) + 1;
      });
      level = 1;
    },
  };

  // The bands. Each plays the same bars its own way; level evens out how loud they are and
  // pump is how far the notes give way to each kick.
  const STYLES = {
    // a dance band: four kicks a bar, the bass between them, an arpeggio on top
    drive: {
      level: 1,
      pump: 0.5,
      verse({ at, step, root, chord }) {
        [0, 8].forEach((i) => play.kick(at(i), 0.85));
        [4, 12].forEach((i) => play.clap(at(i), 0.45));
        for (let i = 0; i < 16; i += 2) play.hat(at(i), i % 4 === 2 ? 0.8 : 0.45);
        RIFF.forEach((i) => play.bass(at(i), root, 1.6 * step, 0.85, 9));
        RIFF.forEach((i) => chord(at(i), 0.7, 14, 0.1));
      },
      build({ at, step, root, chord }) {
        [0, 4, 8, 12].forEach((i) => play.kick(at(i), 0.85));
        [0, 2, 4, 6, 8, 9, 10, 11, 12, 13, 14].forEach((i, k) => play.snare(at(i), 0.35 + 0.06 * k));
        for (let i = 0; i < 16; i += 2) play.hat(at(i), 0.6);
        [0, 3, 6].forEach((i) => play.bass(at(i), root, 1.6 * step, 0.85, 8));
        RIFF.forEach((i, k) => chord(at(i), 0.7 + 0.06 * k, 14 - 1.5 * k, 0.12));
        play.riser(at(0), 16 * step);
      },
      drop({ at, step, root, notes, chord, n }) {
        if (n % 4 === 0) play.crash(at(0));
        [0, 4, 8, 12].forEach((i) => play.kick(at(i)));
        [4, 12].forEach((i) => play.clap(at(i)));
        for (let i = 0; i < 16; i++) i % 4 === 2 ? play.hat(at(i), 1, true) : i % 2 && play.hat(at(i), 0.4);
        [2, 6, 10, 14].forEach((i) => play.bass(at(i), root, 1.7 * step, 1, 4));
        RIFF.forEach((i) => chord(at(i), 1, 6, 0.2));
        // the arpeggio: the chord's notes an octave up, a sixteenth each; louder the second time round
        const up = [notes[0] * 2, notes[1] * 2, notes[2] * 2, notes[0] * 4, notes[2] * 2, notes[1] * 2];
        for (let i = 0; i < 16; i++) play.pluck(at(i), up[i % 6], n < 4 ? 0.45 : 0.7, 10, 0.09);
      },
      end({ at, root, notes }) {
        play.crash(at(0));
        play.kick(at(0));
        play.bass(at(0), root, 1.5, 1, 5);
        [...notes, notes[0] * 2].forEach((f) => play.pluck(at(0), f, 1.2, 4, 0.5));
      },
    },
    // a cartoon's band: it tiptoes while the problem is on, then a tuba goes oom-pah and a
    // xylophone has the tune; the eighths swing
    cartoon: {
      level: 1.25,
      pump: 0,
      verse({ at, root, notes }) {
        const sw = (i) => at(i % 4 === 2 ? i + 0.67 : i);
        play.tuba(sw(0), root, 0.16, 1.1);
        play.tuba(sw(8), root * 1.5, 0.16, 1);
        play.block(sw(4), 880, 0.8);
        play.block(sw(12), 660, 0.8);
        for (let i = 0; i < 16; i += 2) play.shaker(sw(i), i % 4 ? 1.1 : 0.6);
        // up the chord and back, on tiptoe
        [0, 1, 2, 1, 0, 1, 2].forEach((k, i) => play.mallet(sw(2 * i), notes[k] * 2, 0.9, 0.12));
      },
      build({ at, step, root, notes }) {
        [0, 4, 8, 12].forEach((i) => play.tuba(at(i), root, 0.14, 0.85));
        for (let i = 0; i < 15; i++) play.snare(at(i), 0.25 + 0.045 * i);
        play.slide(at(0), notes[2], notes[2] * 2, 15 * step);
        play.swell(at(8), 8 * step, 0.8);
      },
      drop({ at, root, notes, chord, n }) {
        const sw = (i) => at(i % 4 === 2 ? i + 0.67 : i),
          high = [notes[0] * 2, notes[1] * 2, notes[2] * 2, notes[0] * 4];
        if (n % 4 === 0) play.crash(at(0), 0.7);
        [0, 4, 8, 12].forEach((i, k) => play.tuba(at(i), k % 2 ? root * 1.5 : root, 0.2, 1));
        [2, 6, 10, 14].forEach((i) => chord(sw(i), 0.9, 7, 0.07));
        [0, 8].forEach((i) => play.kick(at(i), 0.6));
        [4, 12].forEach((i) => play.block(at(i), 880, 0.6));
        for (let i = 0; i < 16; i += 2) play.shaker(sw(i), i % 4 ? 2 : 1);
        [4, 12].forEach((i) => play.hat(at(i), 0.5));
        // the tune: down the chord and up one bar, down from the top the next
        (n % 2 ? [3, 2, 1, 2, 0, 1, 2, 3] : [2, 1, 0, 1, 2, 3, 2]).forEach((k, i) => play.mallet(sw(2 * i), high[k], 1, 0.16));
      },
      // ta-da
      end({ at, root, notes, chord }) {
        chord(at(0), 1, 8, 0.08);
        play.tuba(at(0), root, 0.12, 1);
        play.block(at(0), 880, 0.8);
        const da = at(3);
        play.crash(da, 0.9);
        play.kick(da, 0.8);
        play.tuba(da, root, 0.9, 1.1);
        [...notes, notes[0] * 2].forEach((f) => play.pluck(da, f, 1.1, 5, 0.45));
        [notes[0] * 2, notes[1] * 2, notes[2] * 2, notes[0] * 4].forEach((f, k) => play.mallet(da + 0.045 * k, f, 1, 0.3));
      },
    },
    // a band in a hurry: half time while the problem is on, toms into the answer, then a
    // backbeat, a bass that jumps the octave on every eighth and a run of sixteenths
    dynamic: {
      level: 1.05,
      pump: 0.3,
      verse({ at, step, root, chord }) {
        [0, 6].forEach((i) => play.kick(at(i), 0.9));
        play.snare(at(8), 0.9);
        for (let i = 0; i < 16; i += 2) play.hat(at(i), i % 4 ? 0.7 : 0.45);
        for (let i = 0; i < 16; i += 2) play.bass(at(i), root, 0.9 * step, 0.8, 14);
        chord(at(0), 0.8, 10, 0.25);
        chord(at(11), 0.6, 12, 0.15);
      },
      build({ at, step, root, chord }) {
        [0, 4, 8, 12].forEach((i) => play.kick(at(i), 0.9));
        [0, 2, 4, 6].forEach((i, k) => play.snare(at(i), 0.5 + 0.08 * k));
        [8, 9, 10, 11, 12, 13, 14].forEach((i, k) => play.tom(at(i), 220 - 18 * k, 0.7 + 0.05 * k));
        for (let i = 0; i < 8; i += 2) play.bass(at(i), root, 0.9 * step, 0.8, 12);
        play.riser(at(0), 16 * step);
        chord(at(0), 0.9, 8, 0.3);
      },
      drop({ at, step, root, notes, chord, n }) {
        if (n % 2 === 0) play.crash(at(0));
        [0, 6, 8].forEach((i) => play.kick(at(i)));
        [4, 12].forEach((i) => (play.snare(at(i), 1.1), play.clap(at(i), 0.6)));
        for (let i = 0; i < 16; i++) play.hat(at(i), i % 4 === 2 ? 0.9 : i % 2 ? 0.35 : 0.55);
        for (let i = 0; i < 16; i += 2) play.bass(at(i), i % 4 ? root * 2 : root, 0.95 * step, 1, 5);
        [0, 6, 12].forEach((i) => chord(at(i), 1, 5, 0.28));
        const run = [notes[0], notes[1], notes[2], notes[0] * 2, notes[1] * 2, notes[2] * 2, notes[0] * 4, notes[2] * 2];
        for (let i = 0; i < 16; i++) play.pluck(at(i), run[i % 8] * 2, n < 4 ? 0.5 : 0.75, 9, 0.08);
        // every fourth bar ends on a fill
        if (n % 4 === 3) [12, 13, 14, 15].forEach((i, k) => play.snare(at(i), 0.6 + 0.12 * k));
      },
      end({ at, root, notes }) {
        play.crash(at(0));
        play.kick(at(0));
        play.snare(at(0), 1);
        play.bass(at(0), root, 1.5, 1, 4);
        [...notes, notes[0] * 2, notes[2] * 2].forEach((f) => play.pluck(at(0), f, 1.1, 3.5, 0.55));
      },
    },
    // a product film's band: a muted figure of eighths, an electric piano, a held bass and
    // a shaker; from the answer on a light beat and one clear high note a bar
    pro: {
      level: 1.25,
      pump: 0.12,
      verse({ at, step, root, notes }) {
        const figure = [notes[0], notes[2], notes[1], notes[2]];
        play.kick(at(0), 0.55);
        for (let i = 0; i < 16; i += 2) play.shaker(at(i), i % 4 ? 1.6 : 0.9);
        for (let i = 0; i < 16; i += 2) play.pluck(at(i), figure[(i / 2) % 4], 0.9, 8, 0.07);
        play.sub(at(0), root, 15.5 * step, 0.8);
        notes.forEach((f) => play.keys(at(0), f, 0.8));
      },
      build({ at, step, root, notes }) {
        const figure = [notes[0], notes[2], notes[1], notes[2]];
        [0, 4, 8, 12].forEach((i) => play.kick(at(i), 0.5 + 0.03 * i));
        for (let i = 0; i < 16; i += 2) play.shaker(at(i), 1.7);
        for (let i = 0; i < 16; i += 2) play.pluck(at(i), figure[(i / 2) % 4], 0.9, 8 - i / 4, 0.08);
        for (let i = 8; i < 16; i += 2) play.pluck(at(i), figure[(i / 2) % 4] * 2, 0.6 + 0.02 * i, 8, 0.08);
        play.sub(at(0), root, 15.5 * step, 0.85);
        notes.forEach((f) => play.keys(at(0), f, 0.9, 1.2));
        play.swell(at(4), 12 * step, 1.2);
      },
      drop({ at, step, root, notes, name, n }) {
        const figure = [notes[0], notes[2], notes[1], notes[2]];
        if (n % 4 === 0) play.crash(at(0), 0.6);
        [0, 8].forEach((i) => play.kick(at(i), 0.85));
        [4, 12].forEach((i) => (play.kick(at(i), 0.5), play.clap(at(i), 0.5)));
        for (let i = 0; i < 16; i++) play.shaker(at(i), i % 2 ? 1 : 1.7);
        [4, 12].forEach((i) => play.hat(at(i), 0.45));
        for (let i = 0; i < 16; i += 2) play.tuba(at(i), root, 0.95 * step, 0.6);
        for (let i = 0; i < 16; i += 2) {
          play.pluck(at(i), figure[(i / 2) % 4], 0.95, 6, 0.08);
          play.pluck(at(i), figure[(i / 2) % 4] * 2, 0.7, 7, 0.07);
        }
        [0, 10].forEach((i) => notes.forEach((f) => play.keys(at(i), f, 1.1, 0.8)));
        // the high note: E, D, C, C over the four chords
        play.ping(at(0), (name === "C" || name === "G" ? notes[1] : notes[0]) * 4, step, 1.4);
      },
      end({ at, step, root, notes }) {
        play.crash(at(0), 0.6);
        play.kick(at(0), 0.8);
        play.sub(at(0), root, 1.5, 0.9);
        [...notes, notes[0] * 2].forEach((f) => play.keys(at(0), f, 1.1, 1.1));
        play.ping(at(0), notes[0] * 4, step);
      },
    },
  };
  for (const [name, t, ...args] of cueList) {
    if (!sounds[name]) throw new Error(`cuts-sound: no sound "${name}"`);
    sounds[name](t, ...args);
  }

  // a small room: four echoes side by side, then two that smear them; the right ear's are a
  // little longer than the left's
  const room = (k) => {
    const out = new Float32Array(n);
    for (const ms of [29.7, 37.1, 41.1, 43.7]) {
      const d = Math.round((ms * k * SR) / 1000),
        line = new Float32Array(d);
      let damp = 0;
      for (let i = 0, j = 0; i < n; i++, j = (j + 1) % d) {
        const y = line[j];
        damp = y * 0.7 + damp * 0.3;
        line[j] = send[i] + damp * 0.8;
        out[i] += y * 0.25;
      }
    }
    for (const ms of [5.0, 1.7]) {
      const d = Math.round((ms * k * SR) / 1000),
        line = new Float32Array(d);
      for (let i = 0, j = 0; i < n; i++, j = (j + 1) % d) {
        const y = line[j],
          x = out[i];
        line[j] = x + y * 0.6;
        out[i] = y - x * 0.6;
      }
    }
    return out;
  };
  const wetL = room(1),
    wetR = room(1.031);
  // the music's notes give way to each kick and come back within a beat
  const duck = new Float32Array(n).fill(1);
  for (const t of kicks) {
    const a = Math.round(t * SR),
      m = Math.min(n - a, Math.round(0.4 * SR));
    for (let i = 0; i < m; i++) duck[a + i] = Math.min(duck[a + i], 1 - pump * Math.exp(-i / (0.1 * SR)));
  }
  // the last 30 ms fade, so that a film never ends on a click
  const tail = Math.round(0.03 * SR);
  const left = new Float32Array(n),
    right = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const g = Math.min(1, (n - 1 - i) / tail),
      v = dry[i] + drum[i] + tone[i] * duck[i];
    left[i] = Math.tanh(v + 0.3 * wetL[i]) * g;
    right[i] = Math.tanh(v + 0.3 * wetR[i]) * g;
  }
  return { left, right };
}

// the track as a 16-bit stereo WAV file; films with the same cues share one
const made = new Map();
function wav(cueList, seconds) {
  const key = JSON.stringify([cueList, seconds]);
  if (!made.has(key)) made.set(key, encode(track(cueList, seconds)));
  return made.get(key);
}

function encode({ left, right }) {
  const n = left.length,
    file = Buffer.alloc(44 + n * 4);
  file.write("RIFF", 0);
  file.writeUInt32LE(36 + n * 4, 4);
  file.write("WAVEfmt ", 8);
  file.writeUInt32LE(16, 16);
  file.writeUInt16LE(1, 20);
  file.writeUInt16LE(2, 22);
  file.writeUInt32LE(SR, 24);
  file.writeUInt32LE(SR * 4, 28);
  file.writeUInt16LE(4, 32);
  file.writeUInt16LE(16, 34);
  file.write("data", 36);
  file.writeUInt32LE(n * 4, 40);
  for (let i = 0; i < n; i++) {
    file.writeInt16LE(Math.round(Math.max(-1, Math.min(1, left[i])) * 32767), 44 + i * 4);
    file.writeInt16LE(Math.round(Math.max(-1, Math.min(1, right[i])) * 32767), 46 + i * 4);
  }
  return file;
}

module.exports = { wav, track, SR };
