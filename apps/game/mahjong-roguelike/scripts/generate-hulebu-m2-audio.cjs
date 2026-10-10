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
const notes = {
  table: [261.63, 329.63, 392, 440, 392, 329.63, 293.66, 329.63],
  tile: [1200], chi: [660, 880], peng: [460, 460],
  gang: [220, 440, 660], bugang: [220, 440, 660, 880],
  hu: [523.25, 659.25, 783.99, 1046.5], shuffle: [820, 680, 920, 760, 1050],
  undo: [880, 660, 440], discard: [550, 330], reward: [783.99, 1046.5, 1318.5],
  clear: [523.25, 659.25, 783.99, 1046.5], failed: [392, 329.63, 261.63],
};

function meta(file, importer, ver, files = []) {
  if (fs.existsSync(file + ".meta")) return;
  const hash = crypto.createHash("sha256").update(path.relative(assets, file)).digest("hex");
  const uuid = [hash.slice(0, 8), hash.slice(8, 12), hash.slice(12, 16), hash.slice(16, 20), hash.slice(20, 32)].join("-");
  fs.writeFileSync(file + ".meta", JSON.stringify({ ver, importer, imported: true, uuid, files, subMetas: {}, userData: {} }, null, 2) + "\n");
}

function synthesize(key, duration) {
  const count = Math.round(duration * sampleRate);
  const data = Buffer.alloc(44 + count * 2);
  data.write("RIFF", 0); data.writeUInt32LE(data.length - 8, 4); data.write("WAVEfmt ", 8);
  data.writeUInt32LE(16, 16); data.writeUInt16LE(1, 20); data.writeUInt16LE(1, 22);
  data.writeUInt32LE(sampleRate, 24); data.writeUInt32LE(sampleRate * 2, 28);
  data.writeUInt16LE(2, 32); data.writeUInt16LE(16, 34); data.write("data", 36); data.writeUInt32LE(count * 2, 40);
  const melody = notes[key];
  const spacing = key === "table" ? 0.85 : duration * 0.55 / melody.length;
  for (let i = 0; i < count; i++) {
    const t = i / sampleRate;
    let sample = 0;
    for (let note = 0; note < melody.length; note++) {
      const elapsed = t - note * spacing;
      if (elapsed < 0) continue;
      const frequency = melody[note];
      const decay = key === "table" ? 3.2 : 12;
      const envelope = Math.min(1, elapsed / 0.004) * Math.exp(-elapsed * decay);
      const phase = 2 * Math.PI * frequency * elapsed;
      sample += envelope * (Math.sin(phase) + 0.24 * Math.sin(phase * 2.01) + 0.08 * Math.sin(phase * 3.98));
    }
    // Smooth boundaries prevent clicks and keep the loop seam silent.
    const fade = Math.min(1, i / (sampleRate * 0.005), (count - 1 - i) / (sampleRate * 0.04));
    const value = Math.tanh(sample * 0.38) * fade * 0.7;
    data.writeInt16LE(Math.round(value * 32767), 44 + i * 2);
  }
  return data;
}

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
  const bytes = synthesize(key, cue.duration);
  fs.writeFileSync(path.join(output, file), bytes);
  meta(path.join(output, file), "audio-clip", "1.0.0", [".json", ".wav"]);
  clips[key] = { file, resource: "audio/m2/" + key, bus: key === "table" ? "music" : "sfx", loop: key === "table", ...cue, sha256: crypto.createHash("sha256").update(bytes).digest("hex"), license: "project-original" };
}
fs.writeFileSync(path.join(output, "manifest.json"), JSON.stringify({ version: 1, sampleRate, clips }, null, 2) + "\n");
meta(path.join(output, "manifest.json"), "json", "1.0.1", [".json"]);
console.log("Generated " + Object.keys(clips).length + " original audio clips in " + output);
