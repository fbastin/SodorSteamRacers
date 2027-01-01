// Records engine whistles offline, exactly as the game synthesizes them, and reports their loudness.
//   npm run whistle -- [--write] [Engine ...]
// Writes out/whistles/<engine>.wav. With --write it also saves whistles/<engine>.mp3 in the game folder
// (192 kbps, the format of the files already there). Loudness and MP3 need ffmpeg on the PATH.
// The steam whistles sit between about -15 and -18 LUFS: keep a new one in that range.
const fs = require('fs'), path = require('path'), { execFileSync, spawnSync } = require('child_process');
const { openGame, parseArgs, engineNames, run, OUT } = require('./lib');

const hasFfmpeg = (() => { try { execFileSync('ffmpeg', ['-version'], { stdio: 'ignore' }); return true; } catch (e) { return false; } })();

function wav(left, right, rate) {   // 16-bit stereo PCM
  const n = left.length, b = Buffer.alloc(44 + n * 4);
  b.write('RIFF', 0); b.writeUInt32LE(36 + n * 4, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(2, 22);
  b.writeUInt32LE(rate, 24); b.writeUInt32LE(rate * 4, 28); b.writeUInt16LE(4, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(n * 4, 40);
  const s = x => Math.round(Math.max(-1, Math.min(1, x)) * 32767);
  for (let i = 0; i < n; i++) { b.writeInt16LE(s(left[i]), 44 + i * 4); b.writeInt16LE(s(right[i]), 46 + i * 4); }
  return b;
}

run(async () => {
  const { opts, rest } = parseArgs({ flags: ['write'] });
  if (opts.write && !hasFfmpeg) throw new Error('--write needs ffmpeg on the PATH to make the MP3');
  const { browser, page, errors } = await openGame({ settings: { quality: 'low' } });
  await page.evaluate(() => { if (typeof addTimothy === 'function') addTimothy(false); if (typeof addShed17 === 'function') addShed17(false); if (typeof addColdyFell === 'function') addColdyFell(false); });
  const dir = path.join(OUT, 'whistles'); fs.mkdirSync(dir, { recursive: true });
  for (const name of await engineNames(page, rest)) {
    const r = await page.evaluate(async name => {
      const c = CHARS.find(e => e.name === name), pat = VOICE[name].pat || [[0, 0.55]], end = pat[pat.length - 1][0] + pat[pat.length - 1][1];
      const rate = 44100, ctx = new OfflineAudioContext(2, Math.round(rate * (end + 1.15)), rate);   // the pattern and its echo
      AC = ctx; audioClock = 0; setupMixer(); engineWhistle(c);
      const buf = await ctx.startRendering(); audioClock = null; AC = null;
      return { rate, l: Array.from(buf.getChannelData(0)), r: Array.from(buf.getChannelData(1)) };
    }, name);
    const slug = name.toLowerCase().replace(/\s+/g, '');
    const file = path.join(dir, slug + '.wav');
    fs.writeFileSync(file, wav(r.l, r.r, r.rate));
    let peak = 0; for (const ch of [r.l, r.r]) for (const x of ch) peak = Math.max(peak, Math.abs(x));
    let line = `${name.padEnd(16)} ${(r.l.length / r.rate).toFixed(2)} s, peak ${(20 * Math.log10(peak)).toFixed(1)} dB`;
    if (hasFfmpeg) {
      const log = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', file, '-af', 'ebur128=peak=none', '-f', 'null', '-'], { encoding: 'utf8' }).stderr || '';   // ffmpeg reports on stderr
      const m = [...log.matchAll(/I:\s+(-?[\d.]+) LUFS/g)].pop(); if (m) line += `, ${m[1]} LUFS`;   // the last one is the summary
    }
    if (opts.write) {
      const mp3 = path.resolve(__dirname, '..', 'whistles', slug + '.mp3');
      execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-i', file, '-codec:a', 'libmp3lame', '-b:a', '192k', '-id3v2_version', '4', mp3]);
      line += ` → whistles/${path.basename(mp3)}`;
    }
    console.log(line);
  }
  await browser.close();
  if (errors.length) { console.log('Page errors:\n' + errors.join('\n')); process.exit(1); }
});
