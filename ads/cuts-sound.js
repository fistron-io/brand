// The cut's sound: an effect for what happens on the stage and a quiet chord under the ending.
// Every sound is made here from sines and noise; there is no recording and no library sound.
//
//   const { wav } = require("./cuts-sound");
//   fs.writeFileSync("flaky.wav", wav(cueList, seconds));
//
// cueList is what cues() of cuts.js returns: [[sound, time in seconds, ...arguments]].
const SR = 48000,
  TAU = Math.PI * 2,
  // how loud the whole track is; a film then measures about -20 LUFS
  LEVEL = 1.6;

// the notes the pitched sounds use, all of C major so that an effect never clashes with the chord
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
  const dry = new Float32Array(n),
    send = new Float32Array(n);
  // adds a sound: from t0 for len seconds, fn(t) is its sample, wet how much of it echoes
  const put = (t0, len, gain, wet, fn) => {
    const a = Math.max(0, Math.round(t0 * SR)),
      m = Math.min(n - a, Math.round(len * SR));
    for (let i = 0; i < m; i++) {
      const v = fn(i / SR) * gain;
      dry[a + i] += v;
      send[a + i] += v * wet;
    }
  };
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
  const band = (t0, len, gain, wet, fc, q, envelope, seed) => {
    const rnd = noise(seed);
    let low = 0,
      mid = 0;
    put(t0, len, gain, wet, (t) => {
      const f = 2 * Math.sin((Math.PI * Math.min(7000, fc(t / len))) / SR);
      low += f * mid;
      const high = rnd() - low - q * mid;
      mid += f * high;
      return mid * envelope(t);
    });
  };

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
      sounds.note(t + 0.17, N.C6, gain);
    },
    // the tired face: a low note that sinks
    sigh(t, gain = 0.1) {
      glide(t, N.A3 * 1.06, N.F3, 1.4, gain, 0.4, (x) => smooth(ar(x, 1.4, 0.18, 0.55)), 0.12, 0.012);
    },
    // the face in panic: three quick notes up
    panic(t, gain = 0.11) {
      [880, 1046.5, 1244.5].forEach((f, i) =>
        put(t + 0.16 * i, 0.16, gain, 0.25, (x) => (Math.sin(TAU * f * x) + 0.3 * Math.sin(TAU * 3 * f * x)) * ad(x, 0.004, 0.05)),
      );
    },
    // the relieved face: a chord, one note after the other
    relief(t, gain = 0.12) {
      [N.C5, N.E5, N.G5, N.C6].forEach((f, i) => sounds.note(t + 0.15 * i, f, gain * (i === 3 ? 0.8 : 1), 1.6));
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
    // under the series' ending, 8.1 s: a chord as the line appears, a brighter one as
    // "engineering" becomes "your", and it is gone before the film ends
    ending(t) {
      sounds.pad(t + 0.3, [N.F3, N.C4, N.E4, N.A4], 4.4, 0.02, 1.2, 1.4);
      sounds.pad(t + 3.6, [N.C3, N.G3, N.D4, N.E4, N.G4], 4.4, 0.02, 0.9, 1.5);
      sounds.note(t + 3.85, N.G5, 0.09, 2.2);
      sounds.note(t + 6.2, N.C6, 0.07, 1.8);
    },
    // under the teaser's last card: a chord for "Assured", a brighter one for "not assumed."
    assured(t) {
      sounds.pad(t + 0.5, [N.F3, N.C4, N.E4, N.A4], 2.9, 0.022, 0.5, 1.2);
      sounds.note(t + 0.75, N.G5, 0.1, 2);
      sounds.pad(t + 2.2, [N.C3, N.G3, N.D4, N.E4, N.G4], 3.0, 0.022, 0.5, 1.6);
      sounds.note(t + 2.45, N.C6, 0.1, 2);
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
  // the last 30 ms fade, so that a film never ends on a click
  const tail = Math.round(0.03 * SR);
  const left = new Float32Array(n),
    right = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const g = Math.min(1, (n - 1 - i) / tail);
    left[i] = Math.tanh(LEVEL * (dry[i] + 0.3 * wetL[i])) * g;
    right[i] = Math.tanh(LEVEL * (dry[i] + 0.3 * wetR[i])) * g;
  }
  return { left, right };
}

// the track as a 16-bit stereo WAV file
function wav(cueList, seconds) {
  const { left, right } = track(cueList, seconds);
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
