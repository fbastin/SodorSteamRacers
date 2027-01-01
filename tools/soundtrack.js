// Exports the game's soundtrack (menu theme + every track theme + Shed 17 horror themes) to MP3 files.
//   npm run soundtrack -- [--write] [filter ...]
// Writes out/soundtrack/*.wav. With --write it also saves soundtrack/*.mp3 in the game folder (128 kbps stereo).
// Needs ffmpeg on the PATH.
const fs = require('fs'), path = require('path'), { execFileSync, spawnSync } = require('child_process');
const { openGame, parseArgs, run, OUT } = require('./lib');

const hasFfmpeg = (() => { try { execFileSync('ffmpeg', ['-version'], { stdio: 'ignore' }); return true; } catch (e) { return false; } })();

function wav(left, right, rate) {
  const n = left.length, b = Buffer.alloc(44 + n * 4);
  b.write('RIFF', 0); b.writeUInt32LE(36 + n * 4, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(2, 22);
  b.writeUInt32LE(rate, 24); b.writeUInt32LE(rate * 4, 28); b.writeUInt16LE(4, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(n * 4, 40);
  const s = x => Math.round(Math.max(-1, Math.min(1, x)) * 32767);
  for (let i = 0; i < n; i++) { b.writeInt16LE(s(left[i]), 44 + i * 4); b.writeInt16LE(s(right[i]), 46 + i * 4); }
  return b;
}

run(async () => {
  const { opts, rest } = parseArgs({ flags: ['write'] });
  if (opts.write && !hasFfmpeg) throw new Error('--write needs ffmpeg on the PATH to make the MP3s');
  const filters = rest.map(s => s.toLowerCase());
  const match = name => !filters.length || filters.some(f => name.toLowerCase().includes(f));

  const wavDir = path.join(OUT, 'soundtrack'); fs.mkdirSync(wavDir, { recursive: true });
  const outDir = path.resolve(__dirname, '..', 'soundtrack');
  if (opts.write) fs.mkdirSync(outDir, { recursive: true });

  const { browser, page, errors } = await openGame({ settings: { quality: 'low' } });

  // 1) Recorded menu theme extracted straight from music/menu.js (lossless copy)
  if (match('menu')) {
    const menuSrc = path.resolve(__dirname, '..', 'music', 'menu.js');
    if (fs.existsSync(menuSrc)) {
      const m = fs.readFileSync(menuSrc, 'utf8').match(/data\s*:\s*['"]([A-Za-z0-9+/=\s]+)['"]/);
      if (m) {
        const buf = Buffer.from(m[1].replace(/\s+/g, ''), 'base64');
        const dst = path.join(outDir, '00-menu.mp3');
        if (opts.write) fs.writeFileSync(dst, buf);
        console.log(`00-menu.mp3`.padEnd(28) + `${(buf.length / 1024).toFixed(0)} KB (extracted from music/menu.js)`);
      }
    }
  }

  // 2) Synthesized track themes (16 regular tracks + Shed 17 + Shed 17 final lap)
  const items = await page.evaluate(() => {
    const list = TRACKS.map((t, i) => ({
      file: String(i + 1).padStart(2, '0') + '-' + t.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
      title: t.name,
      num: i + 1,
      kind: 'track',
      idx: i,
      fin: false,
    }));
    list.push({ file: '17-shed-17', title: 'Shed 17', num: 17, kind: 'shed17', fin: false });
    list.push({ file: '18-shed-17-final-lap', title: 'Shed 17 (Final Lap)', num: 18, kind: 'shed17', fin: true });
    list.push({ file: '19-coldy-fell', title: 'Coldy Fell', num: 19, kind: 'coldyfell', fin: false });
    list.push({ file: '20-coldy-fell-final-lap', title: 'Coldy Fell (Final Lap)', num: 20, kind: 'coldyfell', fin: true });
    return list;
  });

  for (const item of items) {
    if (!match(item.file) && !match(item.title)) continue;
    const r = await page.evaluate(async item => {
      const isShed = item.kind === 'shed17', isColdy = item.kind === 'coldyfell';
      const S = isShed ? SHED17.track.style : isColdy ? COLDY.track.style : (STYLES[item.idx] || STYLES[0]);
      const song = isShed ? SHED17_SONG : isColdy ? COLDY_SONG : SONG;
      const fin = !!item.fin;
      const sd = S.step * (fin ? (S.horror ? 0.78 : 0.86) : 1);
      const tr = (isShed || isColdy) ? (fin ? -1 : 0) : ((TRACK_KEYS[item.idx] || 0) + (fin ? 2 : 0));
      const v = S.gain || 1;
      const bars = song.length;
      const tail = (isShed || isColdy) ? 2.4 : 1.6;
      const totalSec = bars * 16 * sd + tail;
      const rate = 44100;
      const ctx = new OfflineAudioContext(2, Math.round(rate * totalSec), rate);
      AC = ctx; audioClock = 0; setupMixer();
      for (let bi = 0; bi < bars; bi++) {
        const bar = song[bi], next = song[(bi + 1) % bars];
        for (let st = 0; st < 16; st++) {
          const swing = st % 4 === 2 ? S.swing * sd * 2 : 0;
          playStep(S, bar, next, st, (bi * 16 + st) * sd + swing, sd, tr, v, fin);
        }
      }
      const buf = await ctx.startRendering();
      audioClock = null; AC = null;
      return { rate, secs: buf.length / rate, l: Array.from(buf.getChannelData(0)), r: Array.from(buf.getChannelData(1)) };
    }, item);

    const wavFile = path.join(wavDir, item.file + '.wav');
    fs.writeFileSync(wavFile, wav(r.l, r.r, r.rate));
    let peak = 0; for (const ch of [r.l, r.r]) for (const x of ch) peak = Math.max(peak, Math.abs(x));
    let line = `${(item.file + '.mp3').padEnd(28)}${r.secs.toFixed(1).padStart(5)} s, peak ${(20 * Math.log10(Math.max(1e-6, peak))).toFixed(1)} dB`;
    if (hasFfmpeg) {
      const log = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', wavFile, '-af', 'ebur128=peak=none', '-f', 'null', '-'], { encoding: 'utf8' }).stderr || '';
      const m = [...log.matchAll(/I:\s+(-?[\d.]+) LUFS/g)].pop(); if (m) line += `, ${m[1]} LUFS`;
    }
    if (opts.write) {
      const mp3File = path.join(outDir, item.file + '.mp3');
      execFileSync('ffmpeg', [
        '-hide_banner', '-loglevel', 'error', '-y', '-i', wavFile,
        '-codec:a', 'libmp3lame', '-b:a', '128k', '-id3v2_version', '4',
        '-metadata', `title=${item.title}`,
        '-metadata', 'artist=Sodor Steam Racers',
        '-metadata', 'album=Sodor Steam Racers Soundtrack',
        '-metadata', `track=${item.num}`,
        mp3File,
      ]);
      line += ` → soundtrack/${item.file}.mp3`;
    }
    console.log(line);
  }

  await browser.close();
  if (errors.length) { console.log('Page errors:\n' + errors.join('\n')); process.exit(1); }
});
