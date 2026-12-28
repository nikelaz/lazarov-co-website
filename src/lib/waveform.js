import { readFileSync } from 'node:fs';

// Average level (RMS) of `count` equal slices of a 16-bit PCM WAV, which is what Voice Ready exports.
export function readLevels(path, count) {
  const file = readFileSync(path);
  if (file.toString('latin1', 0, 4) !== 'RIFF' || file.toString('latin1', 8, 12) !== 'WAVE') throw new Error(`${path} is not a WAV file`);

  let format, data;
  for (let at = 12; at + 8 <= file.length;) {
    const id = file.toString('latin1', at, at + 4);
    const size = file.readUInt32LE(at + 4);
    if (id === 'fmt ') format = { channels: file.readUInt16LE(at + 10), rate: file.readUInt32LE(at + 12), bits: file.readUInt16LE(at + 22) };
    if (id === 'data') data = file.subarray(at + 8, at + 8 + size);
    at += 8 + size + (size % 2);
  }
  if (!data || format?.bits !== 16) throw new Error(`${path} must be a 16-bit PCM WAV`);

  const samples = Math.floor(data.length / 2);
  const levels = Array.from({ length: count }, (_, i) => {
    const start = Math.floor((i / count) * samples);
    const end = Math.floor(((i + 1) / count) * samples);
    let sum = 0;
    for (let s = start; s < end; s++) sum += data.readInt16LE(s * 2) ** 2;
    return Math.sqrt(sum / (end - start));
  });
  return { levels, duration: samples / format.channels / format.rate };
}
