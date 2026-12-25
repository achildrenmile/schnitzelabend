// Generate one MP3 per line in tools/voice-lines.json via ElevenLabs.
// Key: ELEVENLABS_API_KEY from the environment, or ELEVENLABS_ENV_FILE=<.env file>. Never stored here.
// Skips files that already exist; delete a file to regenerate it. Needs ffmpeg.
// Usage: node tools/tts.mjs [--only <file>] [--dry]
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const VOICES = { // ElevenLabs voice library, chosen by Michael 2026-12-22
  manfred: 'bRIX82ywyYryS8320ZVY', // Helmut - Polite and Mild
  herbert: 'J5U94vRbS9drxnawJcoc', // Gruber - Clear and Modest
  young: 'r0AkgGRNBikUnbVKxtHG',   // Tom - Youthful Austrian
};
const MODEL = 'eleven_v3';

function apiKey() {
  if (process.env.ELEVENLABS_API_KEY) return process.env.ELEVENLABS_API_KEY;
  const f = process.env.ELEVENLABS_ENV_FILE;
  if (!f) throw new Error('set ELEVENLABS_API_KEY or ELEVENLABS_ENV_FILE');
  const line = fs.readFileSync(f, 'utf8').split('\n').find((l) => /^\s*ELEVENLABS_API_KEY=/.test(l));
  if (!line) throw new Error('ELEVENLABS_API_KEY not in ' + f);
  return line.slice(line.indexOf('=') + 1).trim().replace(/^["']|["']$/g, '');
}

const args = process.argv.slice(2);
const only = args.includes('--only') ? args[args.indexOf('--only') + 1] : null;
const dry = args.includes('--dry');
const lines = JSON.parse(fs.readFileSync(path.join(root, 'tools', 'voice-lines.json'), 'utf8'));
const todo = lines.filter((l) => (!only || l.file === only) && !fs.existsSync(path.join(root, l.file)));
console.log(`${todo.length} to generate, ${todo.reduce((a, l) => a + l.spoken.length, 0)} characters`);
if (dry || !todo.length) process.exit(0);

const key = apiKey();
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'tts-'));
let n = 0;
for (const l of todo) {
  const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${VOICES[l.speaker]}?output_format=mp3_44100_128`, {
    method: 'POST',
    headers: { 'xi-api-key': key, 'Content-Type': 'application/json' },
    body: JSON.stringify({ text: l.spoken, model_id: MODEL, language_code: 'de' }),
  });
  if (!r.ok) { console.log('FAIL', l.file, r.status, (await r.text()).slice(0, 200)); continue; }
  const raw = path.join(tmp, 'raw.mp3');
  fs.writeFileSync(raw, Buffer.from(await r.arrayBuffer()));
  // trim leading/trailing silence, even out loudness, mono 64 kbit/s
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', raw, '-af',
    'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,loudnorm=I=-16:TP=-1.5:LRA=11',
    '-ac', '1', '-ar', '44100', '-b:a', '64k', path.join(root, l.file)]);
  console.log(`ok ${++n}/${todo.length} ${l.file}`);
}
fs.rmSync(tmp, { recursive: true, force: true });
