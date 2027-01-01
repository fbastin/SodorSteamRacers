// Balance: time trials driven by the computer, and optionally full races.
//   npm run sim -- [--tracks "Sodor Meadows,Red Rock Canyon,Misty Moor"] [--races 2] [Engine ...]
// Without engine names, every engine. Prints each engine's time on each track; the computer's driving varies a little,
// so differences of a second or two between runs are noise.
const { openGame, parseArgs, engineNames, run } = require('./lib');

run(async () => {
  const { opts, rest } = parseArgs({ values: ['tracks', 'races'] });
  const { browser, page, errors } = await openGame({ settings: { quality: 'low' } });
  await page.evaluate(() => { if (typeof addTimothy === 'function') addTimothy(false); if (typeof addShed17 === 'function') addShed17(false); if (typeof addColdyFell === 'function') addColdyFell(false); });
  const names = await engineNames(page, rest);
  const tracks = await page.evaluate(list => list.map(t => { const i = /^\d+$/.test(t) ? +t : TRACKS.findIndex(x => x.name.toLowerCase() === t.toLowerCase()); if (!TRACKS[i]) throw new Error(`No track called "${t}"`); return i; }),
    String(opts.tracks || 'Sodor Meadows,Red Rock Canyon,Misty Moor').split(',').map(s => s.trim()));
  const trackNames = await page.evaluate(ts => ts.map(i => TRACKS[i].name), tracks);
  console.log('Time trial (s)'.padEnd(10) + '  ' + trackNames.join(' | '));
  for (const name of names) {
    const times = [];
    for (const ti of tracks) times.push(await page.evaluate(([name, ti]) => {
      mode = 'trial'; selChar = CHARS.findIndex(c => c.name === name); selTrack = ti; launchRace(); player.ai = true;
      for (let n = 0; !player.finished && n < 30 * 400; n++) update(1 / 30);
      return player.finished ? player.finishTime.toFixed(1) : 'DNF';
    }, [name, ti]));
    console.log(name.padEnd(10) + '  ' + times.join(' | '));
  }
  for (let r = 0; r < +(opts.races || 0); r++) {
    const res = await page.evaluate(([name, ti]) => {
      mode = 'single'; selChar = CHARS.findIndex(c => c.name === name); selTrack = ti; launchRace(); player.ai = true;
      for (let n = 0; karts.some(k => !k.finished) && n < 30 * 400; n++) update(1 / 30);
      return TRACKS[ti].name + ': ' + finishOrder.map(k => `${k.c.name} ${k.finishTime.toFixed(1)}`).join(', ') + (karts.some(k => !k.finished) ? ' · not finished: ' + karts.filter(k => !k.finished).map(k => k.c.name).join(', ') : '');
    }, [names[r % names.length], tracks[r % tracks.length]]);
    console.log(`Race ${r + 1}, ${res}`);
  }
  await browser.close();
  if (errors.length) { console.log('Page errors:\n' + errors.join('\n')); process.exit(1); }
});
