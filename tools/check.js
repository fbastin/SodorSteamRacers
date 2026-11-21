// One command to see that the game still works: npm run check
// Builds every engine and track, drives every engine, runs a full race, renders with and without effects,
// tests the automatic quality, opens the menus and plays every whistle. Exits with code 1 when a check fails.
const { openGame, run } = require('./lib');

const CHECKS = [
  ['The game loads', () => ({ ok: CHARS.length > 0 && TRACKS.length > 0, info: `${CHARS.length} engines, ${TRACKS.length} tracks` })],

  ['Every engine builds, in both graphics styles', () => {
    const bad = []; let meshes = 0;
    for (const style of ['real', 'toon']) {
      setGfx(style);
      for (const c of CHARS) {
        const m = buildEngine(c), u = m.userData;
        m.traverse(o => { if (o.isMesh) meshes++; });
        if (!u.wheels.length || u.pupils.length < 2 || !(u.len > 2)) bad.push(`${c.name} (${style})`);
        freeTree(m);
      }
    }
    setGfx('real');
    return { ok: !bad.length, info: bad.length ? 'incomplete: ' + bad.join(', ') : `${CHARS.length * 2} models, ${meshes} meshes` };
  }],

  ['Every track builds', () => {
    const bad = [];
    TRACKS.forEach((t, i) => { buildWorld(i); if (!(T.N > 100) || T.def !== t) bad.push(t.name); });
    return { ok: !bad.length, info: bad.length ? 'failed: ' + bad.join(', ') : `${TRACKS.length} tracks` };
  }],

  ['Every engine drives', () => {
    const bad = [], prog = () => player.lap * T.N + player.idx;
    for (let ci = 0; ci < CHARS.length; ci++) {
      mode = 'trial'; selChar = ci; selTrack = 0; launchRace(); player.ai = true;
      while (countdown > 0) update(1 / 30);
      const p0 = prog();
      for (let i = 0; i < 30 * 20; i++) update(1 / 30);
      const moved = (prog() - p0) / T.N;
      if (!(moved > 0.2) || !isFinite(player.x)) bad.push(`${CHARS[ci].name} (${(moved * 100).toFixed(0)}% of a lap)`);
    }
    return { ok: !bad.length, info: bad.length ? 'stuck: ' + bad.join(', ') : `${CHARS.length} engines, 20 s each` };
  }],

  ['A full race finishes', () => {
    mode = 'single'; selChar = 0; selTrack = 3; launchRace(); player.ai = true;
    for (let n = 0; karts.some(k => !k.finished) && n < 30 * 400; n++) update(1 / 30);
    const left = karts.filter(k => !k.finished).map(k => k.c.name);
    return { ok: !left.length, info: left.length ? 'not finished: ' + left.join(', ') : `${TRACKS[3].name}: ` + finishOrder.map(k => k.c.name).join(', ') };
  }],

  ['Automatic quality decides as intended', () => {
    const fails = [], feed = (ms, sec) => { for (let t = 0; t < sec * 1000; t += ms) perfTick(ms); };
    const reset = () => { Object.assign(PERF, { ct: 0, cn: 0, wt: 0, wn: 0, settle: 0, step: null, before: 0, stuck: false, prev: 0 }); settings.fx = true; settings.quality = 'high'; applyQuality(); };
    const expect = (label, want) => { const s = { fx: settings.fx, quality: settings.quality, stuck: PERF.stuck }; for (const k in want) if (s[k] !== want[k]) fails.push(`${label}: ${k} is ${s[k]}`); };
    mode = 'single'; selChar = 0; selTrack = 0; launchRace(); while (countdown > 0) update(1 / 30);
    reset(); feed(30, 3.1); expect('33 fps', { fx: false, quality: 'high' }); feed(17, 4.6); expect('then 59 fps', { fx: false, quality: 'high', stuck: false });
    reset(); feed(33.3, 7.7); expect('capped at 30 fps', { fx: true, quality: 'high', stuck: true });
    reset(); feed(40, 3.1); feed(28, 4.6); expect('25 then 36 fps', { fx: false, quality: 'medium' });
    reset(); paused = true; feed(40, 10); paused = false; expect('paused', { fx: true, quality: 'high' });
    Object.assign(PERF, { step: null, stuck: false }); settings.quality = 'low'; applyQuality();
    return { ok: !fails.length, info: fails.length ? fails.join('; ') : 'step kept, step undone, two steps, nothing while paused' };
  }],

  ['Pictures render, with and without effects', () => {
    setGfx('real'); mode = 'single'; selChar = 0; selTrack = 0; launchRace(); player.ai = true;
    for (let i = 0; i < 30 * 6; i++) update(1 / 30);
    const grab = () => {   // copied right after drawing, while the WebGL picture is still there
      const c = document.createElement('canvas'); c.width = 160; c.height = 90; const g = c.getContext('2d');
      g.drawImage(renderer.domElement, 0, 0, 160, 90); const d = g.getImageData(0, 0, 160, 90).data;
      let s = 0, s2 = 0; const n = d.length / 4; for (let i = 0; i < d.length; i += 4) { const v = (d[i] + d[i + 1] + d[i + 2]) / 3; s += v; s2 += v * v; }
      return { d, mean: s / n, sd: Math.sqrt(s2 / n - (s / n) ** 2) };
    };
    settings.fx = false; renderView(); const a = grab();
    settings.fx = true; renderView(); const b = grab();
    let diff = 0; for (let i = 0; i < a.d.length; i += 4) diff += Math.abs(a.d[i] - b.d[i]); diff /= a.d.length / 4;
    return { ok: a.sd > 12 && b.sd > 12 && diff > 0.5 && FX.ready === true,
      info: `plain: mean ${a.mean.toFixed(0)}, contrast ${a.sd.toFixed(0)} · effects: mean ${b.mean.toFixed(0)}, contrast ${b.sd.toFixed(0)} · difference ${diff.toFixed(1)}` + (FX.ready ? '' : ' · effects unavailable') };
  }],

  ['Menus, options and the gallery open', () => {
    toMenu(); setStep('engine');
    const cards = document.querySelectorAll('#chars .card').length;
    showGallery();
    const imgs = [...document.querySelectorAll('#galGrid .gcard img')].filter(i => i.src.startsWith('data:image/png')).length;
    $('gallery').style.display = 'none';
    const opts = ['gfx', 'qual', 'fxo', 'autoq', 'fpsc'].map(id => document.querySelectorAll('#' + id + ' .trk').length);
    return { ok: cards === CHARS.length && imgs === CHARS.length && opts.every(n => n >= 2), info: `${cards} engine cards, ${imgs} gallery portraits, option buttons ${opts.join('/')}` };
  }],

  ['Every whistle sounds', async () => {
    const quiet = [];
    for (const c of CHARS) {
      const v = VOICE[c.name]; if (!v) { quiet.push(c.name + ' (no voice)'); continue; }
      const pat = v.pat || [[0, 0.55]], end = pat[pat.length - 1][0] + pat[pat.length - 1][1];
      const ctx = new OfflineAudioContext(2, Math.round(44100 * (end + 0.6)), 44100);
      AC = ctx; audioClock = 0; setupMixer(); engineWhistle(c);
      const buf = await ctx.startRendering(); let peak = 0;
      for (let ch = 0; ch < 2; ch++) for (const x of buf.getChannelData(ch)) peak = Math.max(peak, Math.abs(x));
      if (!(peak > 0.01)) quiet.push(`${c.name} (peak ${peak.toFixed(4)})`);
    }
    audioClock = null; AC = null;
    return { ok: !quiet.length, info: quiet.length ? 'silent: ' + quiet.join(', ') : `${CHARS.length} whistles` };
  }],
];

run(async () => {
  const t0 = Date.now();
  let game;
  try { game = await openGame({ width: 640, height: 360, settings: { quality: 'low' } }); }
  catch (e) { console.log('FAIL  The game loads  (' + String(e.message || e).split('\n')[0] + ')'); process.exit(1); }
  const { browser, page, errors } = game;
  let failed = 0;
  for (const [name, fn] of CHECKS) {
    const t = Date.now(); let ok = false, info = '';
    try { ({ ok, info } = await page.evaluate(fn)); } catch (e) { info = String(e.message || e).split('\n')[0]; }
    const errs = errors.splice(0);
    if (errs.length) { ok = false; info += (info ? ' · ' : '') + 'page errors: ' + errs.slice(0, 3).join(' / '); }
    if (!ok) failed++;
    console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}  (${info})  ${((Date.now() - t) / 1000).toFixed(1)} s`);
  }
  await browser.close();
  console.log(`\n${failed ? `${failed} of ${CHECKS.length} checks failed` : `All ${CHECKS.length} checks passed`} in ${((Date.now() - t0) / 1000).toFixed(0)} s`);
  process.exit(failed ? 1 : 0);
});
