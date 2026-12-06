import { mkdirSync, writeFileSync } from "node:fs";

const dir = new URL("../../assets/production/audio/sfx/", import.meta.url);
const rate = 44100;
// Each voice is [onset, length, start Hz, end Hz, amplitude, waveform].
// Waveform can be sine, triangle or seeded low-pass noise.
const sounds = [
  ["ui-click", [[0,.07,650,960,.28,"triangle"]]],
  ["costume-selection", [[0,.11,540,750,.25,"triangle"],[.08,.14,930,1010,.22,"sine"]]],
  ["scene-transition", [[0,.25,270,720,.25,"sine"],[0,.23,0,0,.14,"noise"]]],
  ["battle-start", [[0,.11,390,390,.30,"triangle"],[.12,.11,520,520,.26,"triangle"],[.24,.27,780,782,.36,"triangle"]]],
  ["countdown-beep", [[0,.10,800,800,.30,"sine"]]],
  ["answer-confirmation", [[0,.07,520,520,.29,"triangle"],[.06,.13,690,690,.24,"sine"]]],
  ["arcade-action-01", [[0,.20,520,235,.38,"triangle"],[.02,.12,0,0,.16,"noise"]]],
  ["arcade-action-02", [[0,.10,340,615,.31,"triangle"],[.08,.17,470,300,.31,"sine"],[.11,.08,0,0,.16,"noise"]]],
  ["arcade-finisher", [[0,.28,280,610,.32,"triangle"],[.12,.31,680,980,.25,"sine"],[.21,.36,1040,1040,.20,"sine"],[.13,.17,0,0,.16,"noise"]]],
  ["monster-reaction", [[0,.14,430,195,.30,"triangle"],[.03,.09,615,525,.15,"sine"]]],
  ["green-magic-charge", [[0,.42,165,530,.3,"triangle"],[.10,.32,330,720,.20,"sine"]]],
  ["green-magic-travel", [[0,.36,670,215,.29,"triangle"],[.03,.29,0,0,.22,"noise"]]],
  ["green-magic-burst", [[0,.23,0,0,.43,"noise"],[0,.25,490,110,.25,"sine"]]],
  ["character-reaction", [[0,.12,505,470,.28,"triangle"],[.07,.19,400,280,.24,"sine"]]],
  ["monster-dissolve", [[0,.24,500,290,.25,"triangle"],[.08,.35,0,0,.30,"noise"],[.24,.23,250,110,.22,"sine"]]],
  ["defeat", [[0,.22,415,405,.24,"triangle"],[.17,.23,350,343,.25,"triangle"],[.35,.32,260,236,.28,"sine"]]],
  ["victory", [[0,.17,523,523,.24,"triangle"],[.13,.17,659,659,.28,"triangle"],[.26,.17,784,784,.25,"triangle"],[.39,.36,1047,1047,.32,"triangle"],[.39,.34,659,659,.13,"sine"]]],
  ["celebration-sparkle", [[0,.24,1250,1160,.22,"sine"],[.09,.22,1610,1310,.20,"sine"],[.2,.29,1040,930,.16,"sine"]]],
  ["envelope-open", [[0,.31,0,0,.32,"noise"],[.18,.30,420,690,.23,"triangle"]]],
  ["birthday-reveal", [[0,.29,523,523,.24,"sine"],[.13,.34,659,659,.24,"triangle"],[.28,.44,784,784,.23,"sine"],[.4,.5,1047,1047,.18,"sine"]]],
];

mkdirSync(dir, { recursive: true });
for (const [index, [name, voices]] of sounds.entries()) {
  const count = Math.ceil(rate * Math.max(...voices.map(([start, time]) => start + time)));
  const samples = new Float64Array(count);
  let seed = index + 31;
  for (const [start, time, low, high, level, wave] of voices) {
    let filtered = 0;
    for (let i = 0, offset = Math.round(start * rate); i < Math.round(time * rate) && i + offset < count; i++) {
      const t = i / rate;
      const cycles = low * t + (high - low) * t * t / (2 * time);
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      filtered += .12 * (seed / 2147483648 - 1 - filtered);
      const tone = wave === "noise" ? filtered * 2 :
        wave === "triangle" ? 2 / Math.PI * Math.asin(Math.sin(2 * Math.PI * cycles)) : Math.sin(2 * Math.PI * cycles);
      samples[offset + i] += level * tone * Math.max(0, Math.min(1, t / .008, (time - t) / .045));
    }
  }
  let peak = 0;
  for (const sample of samples) peak = Math.max(peak, Math.abs(sample));
  const gain = Math.min(1.7, .46 / Math.max(peak, .01));
  const wav = Buffer.alloc(44 + 2 * count);
  wav.write("RIFF"); wav.writeUInt32LE(wav.length - 8, 4); wav.write("WAVEfmt ", 8);
  wav.writeUInt32LE(16, 16); wav.writeUInt16LE(1, 20); wav.writeUInt16LE(1, 22);
  wav.writeUInt32LE(rate, 24); wav.writeUInt32LE(rate * 2, 28);
  wav.writeUInt16LE(2, 32); wav.writeUInt16LE(16, 34); wav.write("data", 36);
  wav.writeUInt32LE(count * 2, 40);
  for (let i = 0; i < count; i++) wav.writeInt16LE(Math.round(samples[i] * gain * 32767), 44 + i * 2);
  writeFileSync(new URL(String(index + 1).padStart(2, "0") + "-" + name + ".wav", dir), wav);
}
