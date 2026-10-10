// Hulebu M2 audio generator — production-grade project-original synthesis.
//
// Design goals (T300):
// - BGM "table": D-gong pentatonic plucked-string piece (Karplus-Strong), with a
//   soft bass line and a pad, 8 s seamless loop, calm teahouse mood.
// - SFX: layered wood/marimba tones (pitch envelope + harmonic stack + noise
//   transient), combo arpeggios, shuffle as a cluster of tile clacks.
// - Deterministic: every random choice comes from a seeded PRNG, so two runs
//   produce byte-identical files (release gate verifies hashes).
// - Contract (hulebu-cocos-m2-audio.test.ts): 22050 Hz mono 16-bit WAV, exact
//   cue durations, zero first/last sample, peak > 100 and < 32767, manifest
//   sha256 matches bytes, license "project-original".

const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const ts = require("typescript");
const vm = require("node:vm");

const assets = path.resolve(__dirname, "../cocos/hulebu-cocos-3.8.8/assets");
const output = path.join(assets, "resources/audio/m2");
const servicePath = path.join(assets, "scripts/audio/HulebuAudioService.ts");
const compiled = ts.transpileModule(fs.readFileSync(servicePath, "utf8"), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
}).outputText;
const context = { exports: {} };
vm.runInNewContext(compiled, context);
const cues = context.exports.HULEBU_AUDIO_CUES;
const sampleRate = 22050;

// ---------------------------------------------------------------------------
// Shared helpers
// ---------------------------------------------------------------------------

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function meta(file, importer, ver, files = []) {
  if (fs.existsSync(file + ".meta")) return;
  const hash = crypto.createHash("sha256").update(path.relative(assets, file)).digest("hex");
  const uuid = [hash.slice(0, 8), hash.slice(8, 12), hash.slice(12, 16), hash.slice(16, 20), hash.slice(20, 32)].join("-");
  fs.writeFileSync(file + ".meta", JSON.stringify({ ver, importer, imported: true, uuid, files, subMetas: {}, userData: {} }, null, 2) + "\n");
}

function writeWav(file, samples) {
  const count = samples.length;
  const data = Buffer.alloc(44 + count * 2);
  data.write("RIFF", 0); data.writeUInt32LE(data.length - 8, 4); data.write("WAVEfmt ", 8);
  data.writeUInt32LE(16, 16); data.writeUInt16LE(1, 20); data.writeUInt16LE(1, 22);
  data.writeUInt32LE(sampleRate, 24); data.writeUInt32LE(sampleRate * 2, 28);
  data.writeUInt16LE(2, 32); data.writeUInt16LE(16, 34); data.write("data", 36); data.writeUInt32LE(count * 2, 40);
  for (let i = 0; i < count; i++) {
    data.writeInt16LE(Math.round(samples[i] * 32767), 44 + i * 2);
  }
  return data;
}

// Mix helper: add a rendered voice into the target buffer at an offset.
function mixInto(target, voice, offsetSec, velocity = 1) {
  const start = Math.round(offsetSec * sampleRate);
  for (let i = 0; i < voice.length; i++) {
    const j = start + i;
    if (j < 0 || j >= target.length) break;
    target[j] += voice[i] * velocity;
  }
}

// Peak-normalize a mix, then apply micro-fades so boundaries stay click-free.
function finalize(mix, targetPeak = 0.78, fadeInSec = 0.005, fadeOutSec = 0.04) {
  let peak = 0;
  for (let i = 0; i < mix.length; i++) peak = Math.max(peak, Math.abs(mix[i]));
  const scale = peak > 1e-9 ? targetPeak / peak : 0;
  const fadeIn = Math.max(1, Math.round(fadeInSec * sampleRate));
  const fadeOut = Math.max(1, Math.round(fadeOutSec * sampleRate));
  for (let i = 0; i < mix.length; i++) {
    let v = mix[i] * scale;
    if (i < fadeIn) v *= i / fadeIn;
    const tail = mix.length - 1 - i;
    if (tail < fadeOut) v *= tail / fadeOut;
    mix[i] = Math.tanh(v * 1.05) * 0.98;
  }
  mix[0] = 0;
  mix[mix.length - 1] = 0;
  return mix;
}

// ---------------------------------------------------------------------------
// Voices
// ---------------------------------------------------------------------------

// Karplus-Strong plucked string — the guzheng/flavour backbone of the BGM.
function pluckString(freq, durationSec, { damp = 0.996, blend = 0.62, seed = 7, pick = 0.9 } = {}) {
  const rng = mulberry32(seed);
  const period = Math.max(2, Math.round(sampleRate / freq));
  const buffer = new Float32Array(period);
  let last = 0;
  for (let i = 0; i < period; i++) {
    const white = rng() * 2 - 1;
    buffer[i] = (white * 0.8 + last * 0.2) * pick;
    last = buffer[i];
  }
  const total = Math.round(durationSec * sampleRate);
  const out = new Float32Array(total);
  let idx = 0;
  for (let i = 0; i < total; i++) {
    const cur = buffer[idx];
    const nxt = buffer[(idx + 1) % period];
    buffer[idx] = damp * blend * (cur + nxt) * 0.5 + (1 - blend) * cur;
    out[i] = cur;
    idx = (idx + 1) % period;
  }
  // Gentle natural decay tail shaping (KS already decays; smooth the head too).
  const attack = Math.round(0.002 * sampleRate);
  for (let i = 0; i < attack; i++) out[i] *= i / attack;
  return out;
}

// Soft sine voice with slow attack — for the bass line and the pad.
function softTone(freq, durationSec, { harmonics = [[1, 1], [2, 0.18], [3, 0.06]], attackSec = 0.05, releaseSec = 0.3, vibrato = 0 } = {}) {
  const total = Math.round(durationSec * sampleRate);
  const out = new Float32Array(total);
  for (let i = 0; i < total; i++) {
    const t = i / sampleRate;
    const env = Math.min(1, t / attackSec) * Math.exp(-Math.max(0, t - (durationSec - releaseSec)) * (3 / releaseSec));
    const vib = vibrato ? 1 + vibrato * Math.sin(2 * Math.PI * 4.6 * t) : 1;
    let v = 0;
    for (const [mult, amp] of harmonics) v += amp * Math.sin(2 * Math.PI * freq * mult * vib * t);
    out[i] = v * env;
  }
  return out;
}

// Marimba/wood tone: pitch-dropping sine stack with a woody noise transient.
function woodTone(freq, durationSec, { drop = 0.06, noiseSeed = 11, noiseAmp = 0.35, toneAmp = 1, brightness = 1 } = {}) {
  const rng = mulberry32(noiseSeed);
  const total = Math.round(durationSec * sampleRate);
  const out = new Float32Array(total);
  const attack = Math.max(2, Math.round(0.0025 * sampleRate));
  for (let i = 0; i < total; i++) {
    const t = i / sampleRate;
    const pitchEnv = 1 - drop * Math.exp(-t * 34);
    const phase = 2 * Math.PI * freq * pitchEnv * t;
    const env = Math.min(1, i / attack) * Math.exp(-t * 11);
    const noiseEnv = Math.exp(-t * 90);
    const noise = (rng() * 2 - 1) * noiseEnv * noiseAmp;
    const tone = (Math.sin(phase) + 0.35 * brightness * Math.sin(phase * 2.004) + 0.12 * brightness * Math.sin(phase * 3.01)) * env;
    out[i] = (tone * toneAmp + noise) * 0.9;
  }
  return out;
}

// Filtered noise burst (band-ish character via one-pole high+low blend).
function noiseBurst(durationSec, { seed = 3, color = 0.4, decay = 26 } = {}) {
  const rng = mulberry32(seed);
  const total = Math.round(durationSec * sampleRate);
  const out = new Float32Array(total);
  let lp = 0;
  for (let i = 0; i < total; i++) {
    const t = i / sampleRate;
    const white = rng() * 2 - 1;
    lp += (white - lp) * color;
    out[i] = (white * 0.5 + lp * 0.9) * Math.exp(-t * decay);
  }
  const attack = Math.max(1, Math.round(0.001 * sampleRate));
  for (let i = 0; i < attack; i++) out[i] *= i / attack;
  return out;
}

// ---------------------------------------------------------------------------
// Note table
// ---------------------------------------------------------------------------

const N = {
  D2: 73.42, G2: 98.0, A2: 110.0, B2: 123.47,
  D3: 146.83, E3: 164.81, G3: 196.0, A3: 220.0, B3: 246.94,
  D4: 293.66, E4: 329.63, Fs4: 369.99, G4: 392.0, A4: 440.0, B4: 493.88,
  D5: 587.33, E5: 659.26, Fs5: 739.99, G5: 783.99, A5: 880.0, B5: 987.77, D6: 1174.66,
};

// ---------------------------------------------------------------------------
// BGM "table" — 8 s D-gong pentatonic loop
// ---------------------------------------------------------------------------

function composeTable(duration) {
  const mix = new Float32Array(Math.round(duration * sampleRate));
  const beat = 0.5; // 0.5 s per beat -> 16 beats across the loop

  // Melody: two 8-beat phrases in D-gong pentatonic (D E F# A B).
  // Phrase 1 rests on D, phrase 2 answers and resolves home for the loop seam.
  const melody = [
    [0.0, N.D4, 1.6], [0.75, N.E4, 0.5], [1.5, N.Fs4, 0.75], [2.25, N.A4, 1.2],
    [3.0, N.B4, 0.7], [3.5, N.A4, 1.4],
    [4.0, N.E5, 1.2], [4.75, N.D5, 0.6], [5.25, N.B4, 0.7], [6.0, N.A4, 1.0],
    [6.75, N.Fs4, 0.6], [7.0, N.E4, 0.5], [7.25, N.D4, 0.7],
  ];
  for (const [at, freq, len] of melody) {
    mixInto(mix, pluckString(freq, Math.min(len + 0.9, duration - at), { seed: Math.round(freq * 13), damp: 0.9965 }), at, 0.9);
  }
  // Sparkle: two high harmony plucks answering the phrase ends.
  mixInto(mix, pluckString(N.D6, 0.8, { seed: 41, damp: 0.994 }), 3.4, 0.22);
  mixInto(mix, pluckString(N.B5, 0.8, { seed: 43, damp: 0.994 }), 7.4, 0.22);

  // Bass: root movement D - B - G - A per 4 beats, felt rather than heard.
  const bass = [
    [0.0, N.D2, 3.6], [2.0, N.D3, 1.6],
    [4.0, N.B2, 3.6], [6.0, N.G3, 1.7],
    [6.0, N.A2, 1.9],
  ];
  for (const [at, freq, len] of bass) {
    mixInto(mix, softTone(freq, Math.min(len, duration - at), { attackSec: 0.09, releaseSec: 0.5, harmonics: [[1, 1], [2, 0.22], [3, 0.05]] }), at, 0.5);
  }

  // Pad: open fifth breathing under everything.
  mixInto(mix, softTone(N.D3, duration, { attackSec: 1.4, releaseSec: 1.2, harmonics: [[1, 1], [2, 0.1]], vibrato: 0.004 }), 0, 0.16);
  mixInto(mix, softTone(N.A3, duration, { attackSec: 1.8, releaseSec: 1.2, harmonics: [[1, 1], [2, 0.08]], vibrato: 0.004 }), 0, 0.11);

  return finalize(mix, 0.72, 0.004, 0.03);
}

// ---------------------------------------------------------------------------
// SFX
// ---------------------------------------------------------------------------

function composeSfx(key, duration) {
  const mix = new Float32Array(Math.round(duration * sampleRate));

  switch (key) {
    case "tile": {
      mixInto(mix, noiseBurst(0.05, { seed: 5, color: 0.55, decay: 90 }), 0, 0.8);
      mixInto(mix, woodTone(1320, duration, { drop: 0.1, noiseSeed: 6, noiseAmp: 0.1 }), 0.004, 0.8);
      break;
    }
    case "chi": {
      mixInto(mix, woodTone(659.26, 0.12, { noiseSeed: 12 }), 0, 0.8);
      mixInto(mix, woodTone(880, 0.18, { noiseSeed: 13 }), 0.1, 0.85);
      break;
    }
    case "peng": {
      mixInto(mix, woodTone(466, 0.12, { noiseSeed: 14, drop: 0.09 }), 0, 0.95);
      mixInto(mix, woodTone(466, duration - 0.08, { noiseSeed: 15, drop: 0.05 }), 0.08, 1.0);
      break;
    }
    case "gang": {
      const notes = [233, 466, 699];
      notes.forEach((f, i) => mixInto(mix, woodTone(f, duration - i * 0.12, { noiseSeed: 20 + i, drop: 0.05 }), i * 0.12, 0.9));
      break;
    }
    case "bugang": {
      const notes = [233, 466, 699, 932];
      notes.forEach((f, i) => mixInto(mix, woodTone(f, duration - i * 0.1, { noiseSeed: 30 + i, drop: 0.04 }), i * 0.1, 0.88));
      break;
    }
    case "hu": {
      // Rising pentatonic fanfare with a warm dyad tail.
      const notes = [N.D4, N.Fs4, N.A4, N.D5];
      notes.forEach((f, i) => mixInto(mix, pluckString(f, 0.5, { seed: 50 + i, damp: 0.9955 }), i * 0.09, 0.85));
      mixInto(mix, softTone(N.D5, 0.4, { attackSec: 0.01, releaseSec: 0.3 }), 0.27, 0.5);
      mixInto(mix, softTone(N.A4, 0.4, { attackSec: 0.01, releaseSec: 0.3 }), 0.27, 0.4);
      break;
    }
    case "shuffle": {
      // A cluster of tile clacks, spaced like a real wash.
      const rng = mulberry32(77);
      let at = 0.0;
      for (let i = 0; i < 9; i++) {
        mixInto(mix, noiseBurst(0.045, { seed: 80 + i, color: 0.5, decay: 70 }), at, 0.55);
        mixInto(mix, woodTone(900 + Math.round(rng() * 500), 0.05, { noiseSeed: 90 + i, noiseAmp: 0.15 }), at, 0.4);
        at += 0.035 + rng() * 0.05;
        if (at > duration - 0.06) break;
      }
      break;
    }
    case "undo": {
      mixInto(mix, woodTone(784, 0.14, { noiseSeed: 95, drop: 0.05 }), 0, 0.7);
      mixInto(mix, woodTone(523, duration - 0.1, { noiseSeed: 96, drop: 0.04 }), 0.1, 0.75);
      break;
    }
    case "discard": {
      mixInto(mix, noiseBurst(0.06, { seed: 99, color: 0.3, decay: 40 }), 0, 0.6);
      mixInto(mix, woodTone(196, duration - 0.02, { noiseSeed: 100, drop: 0.12, brightness: 0.6 }), 0.01, 0.9);
      break;
    }
    case "reward": {
      const notes = [N.B4, N.D5, N.G5];
      notes.forEach((f, i) => mixInto(mix, pluckString(f, 0.45, { seed: 110 + i, damp: 0.9958 }), i * 0.08, 0.8));
      break;
    }
    case "clear": {
      const notes = [N.D4, N.G4, N.B4, N.D5, N.G5];
      notes.forEach((f, i) => mixInto(mix, pluckString(f, 0.6, { seed: 120 + i, damp: 0.996 }), i * 0.09, 0.78));
      mixInto(mix, softTone(N.G4, 0.5, { attackSec: 0.01, releaseSec: 0.35 }), 0.36, 0.45);
      mixInto(mix, softTone(N.D5, 0.5, { attackSec: 0.01, releaseSec: 0.35 }), 0.36, 0.4);
      break;
    }
    case "failed": {
      // Soft descending minor-third sigh, wood tones with a muted thud.
      const notes = [415.3, 349.23, 277.18];
      notes.forEach((f, i) => mixInto(mix, woodTone(f, 0.3, { noiseSeed: 130 + i, drop: 0.03, brightness: 0.7 }), i * 0.16, 0.8));
      mixInto(mix, softTone(138.59, 0.35, { attackSec: 0.02, releaseSec: 0.25 }), 0.3, 0.5);
      break;
    }
    default: {
      mixInto(mix, woodTone(660, duration, { noiseSeed: 140 }), 0, 0.8);
    }
  }

  return finalize(mix, 0.74, 0.002, 0.03);
}

// ---------------------------------------------------------------------------
// Emission
// ---------------------------------------------------------------------------

fs.mkdirSync(output, { recursive: true });
meta(path.dirname(output), "directory", "1.2.0");
meta(output, "directory", "1.2.0");
meta(path.dirname(servicePath), "directory", "1.2.0");
for (const file of [servicePath, path.join(path.dirname(servicePath), "HulebuCocosAudioDriver.ts")]) {
  meta(file, "typescript", "4.0.24");
}
const clips = {};
for (const [key, cue] of Object.entries(cues)) {
  const file = key + ".wav";
  const samples = key === "table" ? composeTable(cue.duration) : composeSfx(key, cue.duration);
  const bytes = writeWav(path.join(output, file), samples);
  fs.writeFileSync(path.join(output, file), bytes);
  meta(path.join(output, file), "audio-clip", "1.0.0", [".json", ".wav"]);
  clips[key] = { file, resource: "audio/m2/" + key, bus: key === "table" ? "music" : "sfx", loop: key === "table", ...cue, sha256: crypto.createHash("sha256").update(bytes).digest("hex"), license: "project-original" };
}
fs.writeFileSync(path.join(output, "manifest.json"), JSON.stringify({ version: 1, sampleRate, clips }, null, 2) + "\n");
meta(path.join(output, "manifest.json"), "json", "1.0.1", [".json"]);
console.log("Generated " + Object.keys(clips).length + " original audio clips in " + output);
