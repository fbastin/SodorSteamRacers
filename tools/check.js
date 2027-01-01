// One command to see that the game still works: npm run check
// With words after it (npm run check -- saves ghost), only the checks whose names contain one of them run.
// Checks that a browser without WebGL is told what to do, builds every engine and track, drives every engine,
// runs a full race, checks the saves (season, cup, trophies, Hall of Fame, ghosts, damaged and older saves),
// renders with and without effects (the glow included), checks that the effects read the depth at full precision
// (Safari reads it coarsely otherwise), tests the automatic quality, opens the menus in a window the size of a
// phone held sideways, goes through them with the keyboard and a controller, checks that the home screen fits a
// laptop's window and a phone held upright, that the game can go on a phone's home screen, that a shared link
// shows its name, a line and a picture, that it opens without a network once opened online, that on an iPhone it
// fills the screen and keeps clear of its edges, that a race pauses when the controller in use disconnects or
// the page is hidden (which also stops the sound), that a controller player is told how to turn the sound on,
// that the track screen answers at once, that the game asks its questions in a page of its own, that the letter
// keys follow the keyboard (a French one too), that on a phone, upright or sideways, nothing on the race display
// overlaps (the joystick or ◀ ▶, on either side), that a thumb slides from one touch button to the other of its
// pair, that a thumb near ◀ ▶ steers, that the screen's sides can steer instead, on either side, that the
// joystick steers, accelerates and brakes as far as it is pushed, under a thumb too, that the touch controls
// page shows the buttons where a race has them, that a paused race is drawn only a few times a second, that the
// full screen button goes in and out of full screen, and plays every whistle.
// GAME_BROWSER=firefox or GAME_BROWSER=webkit runs them in that browser; the checks it cannot run are then skipped.
// Exits with code 1 when a check fails.
const fs = require('fs'), path = require('path');
const { openGame, launchBrowser, run, GAME, BROWSER, BROWSER_NAME } = require('./lib');
const inNode = fn => Object.assign(fn, { inNode: true });   // a check that runs here rather than in the game's page: it gets the page, or opens a browser of its own

// Both resume buttons, written as the game writes them (menu.js)
const RESUMES = [['resume', '▶ CONTINUE SEASON · Race\u00a03/16 · Thomas · 24\u00a0pts\u00a0(2nd)'], ['resumeCup', '▶ CONTINUE WILD COUNTRY CUP · Race\u00a02/4 · Percy · 10\u00a0pts\u00a0(3rd)']];
// iPhones with a notch or an island, the page filling the screen (viewport-fit=cover): the window's size, the edges of the screen that
// Safari asks to keep clear (its safe-area insets: the notch or the island and the rounded corners on the sides, the home bar below), in
// CSS px, and the iPhone. Sideways from the home screen, then in Safari under its bar, then upright from the home screen, below the
// status bar or under it
const IPHONES = [
  [812, 375, { l: 50, r: 50, b: 21 }, '13 mini'], [844, 390, { l: 47, r: 47, b: 21 }, '13'], [852, 393, { l: 59, r: 59, b: 21 }, '15'],
  [874, 402, { l: 62, r: 62, b: 21 }, '16 Pro'], [932, 430, { l: 59, r: 59, b: 21 }, '15 Pro Max'], [956, 440, { l: 62, r: 62, b: 21 }, '16 Pro Max'],
  [844, 350, { l: 47, r: 47, b: 21 }, '13 in Safari'],
  [390, 797, { b: 34 }, '13 upright'], [430, 878, { b: 34 }, '15 Pro Max upright'], [390, 844, { t: 47, b: 34 }, '13 upright, under the status bar'],
];
// Gives the page the edges of a screen to keep clear, as an iPhone's Safari does through env(safe-area-inset-*), or none
const edges = (page, e) => page.evaluate(e => {
  const s = document.documentElement.style;
  for (const [k, v] of [['t', '--sat'], ['r', '--sar'], ['b', '--sab'], ['l', '--sal']]) if (e && e[k]) s.setProperty(v, e[k] + 'px'); else s.removeProperty(v);
}, e || null);
const safeBox = (w, h, e = {}) => ({ l: e.l || 0, t: e.t || 0, r: w - (e.r || 0), b: h - (e.b || 0) });   // where the game may draw its buttons and text
const sizeName = (w, h, name) => name ? `iPhone ${name} (${w}x${h})` : `${w}x${h}`;

// The home screen in windows of these sizes, with and without both resume buttons: it may neither scroll nor have its blocks overlap,
// nor go past the window's edges, or past those an iPhone keeps clear (a size's third item, as in IPHONES)
async function homeFits(page, sizes) {
  const bad = [];
  try {
    await page.evaluate(() => toMenu());
    for (const [w, h, e, name] of sizes) {
      await page.setViewportSize({ width: w, height: h }); await edges(page, e);
      for (const resumes of [false, true]) {
        const r = await page.evaluate(([resumes, texts, safe]) => {
          dispatchEvent(new Event('resize')); refreshMenu(); setStep('home');   // refreshMenu shows the resume buttons of the saved games: none here
          if (resumes) for (const [id, text] of texts) { $(id).style.display = 'block'; $(id).textContent = text; }
          const m = $('menu'), boxes = ['#mHome h1', '#modes', '#resumes', '#mHome .btns'].map(s => [s, document.querySelector(s).getBoundingClientRect()]).filter(([, b]) => b.height > 0), hits = [];
          for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
            const [sa, a] = boxes[i], [sb, b] = boxes[j];
            if (Math.min(a.right, b.right) - Math.max(a.left, b.left) > 0.5 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 0.5) hits.push(`${sa} and ${sb} overlap`);
          }
          for (const [s, b] of boxes) { const past = Math.max(safe.l - b.left, b.right - safe.r, safe.t - b.top, b.bottom - safe.b); if (past > 0.5) hits.push(`${s} ${Math.round(past)} px past the edge`); }
          return { over: m.scrollHeight - m.clientHeight, hits };
        }, [resumes, RESUMES, safeBox(w, h, e)]);
        if (r.over > 0 || r.hits.length) bad.push(`${sizeName(w, h, name)}${resumes ? ' with both resume buttons' : ''}: ${[r.over > 0 ? `scrolls ${r.over} px` : '', ...r.hits].filter(Boolean).join(', ')}`);
      }
    }
  } finally { await edges(page, null); await page.setViewportSize({ width: 640, height: 360 }); await page.evaluate(() => { dispatchEvent(new Event('resize')); toMenu(); }); }
  return { ok: !bad.length, info: bad.length ? bad.slice(0, 4).join('; ') + (bad.length > 4 ? ` and ${bad.length - 4} more` : '') :
    `${sizes.map(([w, h]) => w + 'x' + h).join(', ')}, with and without both resume buttons: no scrolling, nothing overlaps` };
}

const CHECKS = [
  ['The game loads', () => ({ ok: CHARS.length > 0 && TRACKS.length > 0, info: `${CHARS.length} engines, ${TRACKS.length} tracks` })],

  ['Without 3D graphics the page says what to do', inNode(async () => {
    const browser = await launchBrowser({ webgl: false });   // a browser with WebGL turned off
    if (!browser) return { skip: true, info: `the tools cannot turn WebGL off in ${BROWSER_NAME}` };
    try {
      const page = await browser.newPage({ viewport: { width: 640, height: 360 } });
      await page.goto(GAME, { waitUntil: 'commit' });
      await page.waitForFunction(() => document.body && /WebGL/.test(document.body.innerText), null, { timeout: 10000 }).catch(() => {});
      const text = await page.evaluate(() => document.body.innerText.replace(/\s+/g, ' ').trim());
      const ok = /needs 3D graphics \(WebGL\)/.test(text) && /hardware acceleration/.test(text);
      return { ok, info: ok ? 'a browser without WebGL is told how to turn it on' : `a browser without WebGL shows "${text.slice(0, 80) || 'nothing'}"` };
    } finally { await browser.close(); }
  })],

  ['Every engine builds, in both graphics styles', () => {
    const bad = [], all = [...CHARS]; let meshes = 0;
    for (const e of [TIMOTHY_ENGINE, ...SHED17_ENGINES, ...COLDY_ENGINES]) if (!all.includes(e)) all.push(e);
    for (const style of ['real', 'toon']) {
      setGfx(style);
      for (const c of all) {
        const m = buildEngine(c), u = m.userData;
        m.traverse(o => { if (o.isMesh) meshes++; });
        if (!u.wheels.length || u.pupils.length < 2 || !(u.len > 2)) bad.push(`${c.name} (${style})`);
        freeTree(m);
      }
    }
    setGfx('real');
    return { ok: !bad.length, info: bad.length ? 'incomplete: ' + bad.join(', ') : `${all.length * 2} models, ${meshes} meshes` };
  }],

  ['Every track builds', () => {
    const bad = [];
    TRACKS.forEach((t, i) => { buildWorld(i); if (!(T.N > 100) || T.def !== t) bad.push(t.name); });
    return { ok: !bad.length, info: bad.length ? 'failed: ' + bad.join(', ') : `${TRACKS.length} tracks` };
  }],

  ['Every engine drives', () => {
    const bad = [], prog = () => player.lap * T.N + player.idx;
    for (let ci = 0; ci < CHARS.length; ci++) {
      mode = 'trial'; selChar = ci; selTrack = ci % TRACKS.length; launchRace(); player.ai = true;   // each on another track, night and dusk ones included
      while (countdown > 0) update(1 / 30);
      const p0 = prog();
      for (let i = 0; i < 30 * 20; i++) update(1 / 30);
      const moved = (prog() - p0) / T.N;
      if (!(moved > 0.2) || !isFinite(player.x)) bad.push(`${CHARS[ci].name} on ${TRACKS[selTrack].name} (${(moved * 100).toFixed(0)}% of a lap)`);
    }
    return { ok: !bad.length, info: bad.length ? 'stuck: ' + bad.join(', ') : `${CHARS.length} engines, 20 s each, over ${Math.min(CHARS.length, TRACKS.length)} different tracks` };
  }],

  ['A full race finishes', () => {
    mode = 'single'; selChar = 0; selTrack = 3; launchRace(); player.ai = true;
    for (let n = 0; karts.some(k => !k.finished) && n < 30 * 400; n++) update(1 / 30);
    for (let n = 0; finishDelay > 0 && n < 30 * 5; n++) update(1 / 30);   // the results come 3 s after the player's finish
    const left = karts.filter(k => !k.finished).map(k => k.c.name), res = $('results'); res.scrollTop = 0;
    const shown = res.style.display === 'flex', fits = res.scrollHeight <= res.clientHeight && res.firstElementChild.getBoundingClientRect().top >= 0;
    return { ok: !left.length && shown && fits, info: (left.length ? 'not finished: ' + left.join(', ') : `${TRACKS[3].name}: ` + finishOrder.map(k => k.c.name).join(', ')) +
      (!shown ? ' · no results' : fits ? ' · the results fit a phone held sideways' : ' · the results do not fit a phone held sideways') };
  }],

  ['Season and cup saves are kept and continue', () => {
    const fails = [], sum = o => Object.values(o).reduce((a, b) => a + b, 0);
    const race = () => {   // until the results screen, which the game shows 3 s after the player finishes, saving as it does
      $('results').style.display = 'none'; launchRace(); player.ai = true;
      for (let n = 0; $('results').style.display !== 'flex' && n < 30 * 400; n++) update(1 / 30);
      return $('results').style.display === 'flex';
    };
    clearSeason('season'); clearSeason('cup');
    mode = 'season'; selChar = CHARS.length - 1; diff = 1; newSeason();
    if (!race()) fails.push('the season race did not end');
    else { const r = $('results'); r.scrollTop = 0; if (r.scrollHeight > r.clientHeight) fails.push(`its results scroll ${r.scrollHeight - r.clientHeight} px on a phone held sideways`); }   // two tables: the race and the standings
    const s = loadSeason('season');
    if (!s || s.round !== 1 || s.selChar !== selChar) fails.push('season save: ' + JSON.stringify(s && { round: s.round, selChar: s.selChar }));
    else if (sum(s.pts) !== sum(POINTS)) fails.push(`season points add up to ${sum(s.pts)}, not ${sum(POINTS)}`);
    if (loadSeason('cup')) fails.push('a season race wrote the cup save');
    season = null; continueSeason('season');
    if (!season || season.round !== 1 || curTrack !== season.tracks[1] || state !== 'race') fails.push('continuing the season did not start its race 2');
    mode = 'cup'; selCup = 1; newSeason();
    if (!race()) fails.push('the cup race did not end');
    const c = loadSeason('cup');
    if (!c || c.round !== 1 || c.cup !== 1) fails.push('cup save: ' + JSON.stringify(c && { round: c.round, cup: c.cup }));
    const s2 = loadSeason('season'); if (!s2 || s2.round !== 1) fails.push('a cup race changed the season save');
    // the last race of a cup, far ahead on points: the cup save goes and a gold trophy is kept
    localStorage.removeItem(TROPHY_KEY);
    mode = 'cup'; selCup = 0; newSeason(); season.round = season.tracks.length - 1; season.pts[selChar] = 100;
    if (!race()) fails.push('the last cup race did not end');
    if (loadSeason('cup')) fails.push('the cup save was not cleared after its last race');
    if (cupBest(0, diff) !== 1) fails.push(`trophy: best place ${cupBest(0, diff)} instead of 1`);
    clearSeason('season'); localStorage.removeItem(TROPHY_KEY);
    return { ok: !fails.length, info: fails.length ? fails.join('; ') : 'a season race saved and continued (its results fit a phone held sideways), a cup saved apart, the last cup race gives a gold trophy' };
  }],

  ['Hall of Fame times and ghosts are kept', () => {
    const fails = [], ti = 1;
    for (const k of [HOF_KEY, HOF_OLD, ghostKey(ti)]) localStorage.removeItem(k); hofData = null;
    mode = 'trial'; selChar = 0; selTrack = ti; $('results').style.display = 'none'; launchRace(); player.ai = true;
    for (let n = 0; $('results').style.display !== 'flex' && n < 30 * 400; n++) update(1 / 30);
    const t = player.finishTime;
    hofData = null;   // read back from storage, as after reloading the page
    const h = hofGet(ti, 'trial'), g = loadGhost(ti);
    if (!h.race.length || Math.abs(h.race[0].t - t) > 1e-6 || h.race[0].eng !== CHARS[0].name) fails.push('Hall of Fame: ' + JSON.stringify(h.race[0] || null));
    if (hofGet(ti, 'races').race.length) fails.push('a time trial went into the races table');
    if (!g || Math.abs(g.t - t) > 1e-6 || g.ci !== 0) fails.push('ghost: ' + (g ? g.t : 'none'));
    $('results').style.display = 'none'; launchRace();
    if (!ghost || !ghostMesh) fails.push('the ghost does not race in the next time trial');
    for (const k of [HOF_KEY, ghostKey(ti)]) localStorage.removeItem(k); hofData = null;
    return { ok: !fails.length, info: fails.length ? fails.join('; ') : `${TRACKS[ti].name}: ${t.toFixed(1)} s kept, its ghost races next time` };
  }],

  ['Damaged and older saves are handled', () => {
    const fails = [], put = (k, v) => localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v));
    const roster = [0, 1, 2, 3, 4, 5, 6, 7], pts = {}, skill = {}; roster.forEach(ci => { pts[ci] = 3; skill[ci] = 1; });
    put(SAVE_KEY, '{not json'); if (loadSeason('season') !== null) fails.push('an unreadable season save was accepted');
    put(SAVE_KEY, { round: 1, roster: [0, 1, 2, 3, 4, 5, 6, 99], pts, skill, selChar: 0, diff: 1 }); if (loadSeason('season') !== null) fails.push('a season save with an unknown engine was accepted');
    put(SAVE_KEY, { round: 4, roster, pts, skill, selChar: 0, diff: 1 });   // saved before cups existed: no cup field
    const old = loadSeason('season'); if (!old || old.round !== 4 || old.tracks.length !== TRACKS.length) fails.push('an older season save was not read');
    put(CUP_KEY, { round: 1, cup: 9, roster, pts, skill, selChar: 0, diff: 1 }); if (loadSeason('cup') !== null) fails.push('a cup save with an unknown cup was accepted');
    put(TROPHY_KEY, '[broken'); if (cupBest(0, 1) !== 0) fails.push('broken trophies were not ignored');
    put(ghostKey(0), { t: 'x' }); if (loadGhost(0) !== null) fails.push('a broken ghost was accepted');
    localStorage.removeItem(HOF_KEY); hofData = null;   // times saved before races and time trials had separate tables
    put(HOF_OLD, { [TRACKS[0].name]: { race: [{ t: 90, who: 'A', mode: 'Time Trial' }, { t: 95, who: 'B', mode: 'Single Race · Normal' }], lap: [] } });
    const tr = hofGet(0, 'trial').race, ra = hofGet(0, 'races').race;
    if (tr.length !== 1 || tr[0].t !== 90 || ra.length !== 1 || ra[0].t !== 95) fails.push('the older Hall of Fame was not split into races and time trials');
    for (const k of [SAVE_KEY, CUP_KEY, TROPHY_KEY, ghostKey(0), HOF_KEY, HOF_OLD]) localStorage.removeItem(k); hofData = null;
    return { ok: !fails.length, info: fails.length ? fails.join('; ') : 'broken saves ignored, older season and Hall of Fame saves still read' };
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
    // the glow grows from the brightest parts of the picture: at night, the lamps and headlights. When its first pass
    // did not run, it stayed all black (0); seen at full size, at three moments of a race, it measures about 70 to 250
    selTrack = TRACKS.findIndex(t => t.night); launchRace(); player.ai = true; let glow = 0;
    for (let s = 0; s < 3 && FX.ready; s++) {
      for (let i = 0; i < 30 * 2; i++) update(1 / 30);
      renderView(); const show = fxMat('uniform sampler2D tB; void main(){ gl_FragColor=vec4(texture2D(tB,vUv).rgb,1.0); }', { tB: { value: FX.bloom[0].texture } });
      fxPass(show, null); show.dispose();
      const gl = renderer.getContext(), px = new Uint8Array(gl.drawingBufferWidth * gl.drawingBufferHeight * 4);
      gl.readPixels(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight, gl.RGBA, gl.UNSIGNED_BYTE, px);
      for (let i = 0; i < px.length; i += 4) glow = Math.max(glow, px[i], px[i + 1], px[i + 2]);
    }
    return { ok: a.sd > 12 && b.sd > 12 && diff > 0.5 && glow > 5 && FX.ready === true,
      info: `plain: mean ${a.mean.toFixed(0)}, contrast ${a.sd.toFixed(0)} · effects: mean ${b.mean.toFixed(0)}, contrast ${b.sd.toFixed(0)} · difference ${diff.toFixed(1)} · glow at night ${glow}` + (FX.ready ? '' : ' · effects unavailable') };
  }],

  ['The effects read the depth at full precision', () => {
    // A sampler declared without a precision is lowp: Safari on an iPhone, and WebKit, then read the depth as a 16-bit float, and
    // the ambient occlusion darkens every flat surface near the camera. Chrome and Firefox read it whole either way: what this
    // browser draws cannot show it, so the declarations are checked
    if (!fxInit()) return { ok: true, info: 'no WebGL 2 here, so no effects' };
    const reads = [], low = [];
    for (const [k, m] of Object.entries(FX)) if (m && m.isShaderMaterial)
      for (const [n, u] of Object.entries(m.uniforms)) if (u.value === FX.scene.depthTexture) { reads.push(k); if (!new RegExp(`uniform highp sampler2D ${n}\\b`).test(m.fragmentShader)) low.push(k); }
    const soft = { uniforms: {}, fragmentShader: 'void main() {\n#include <alphatest_fragment>\n}' }; softBeforeCompile(soft);
    if (!/uniform highp sampler2D tSoftDepth\b/.test(soft.fragmentShader)) low.push('the soft smoke');
    return { ok: reads.length > 0 && !low.length,
      info: low.length ? `read in low precision: ${low.join(', ')}` : `the ${reads.length} passes of the ambient occlusion (${reads.join(', ')}) and the soft smoke declare it highp` };
  }],

  ['Menus, options and the gallery open', () => {
    toMenu(); const mode0 = mode, scrolls = [];   // this window is the size of a phone held sideways: every menu screen fits it
    const fits = name => { if ($('menu').scrollHeight > $('menu').clientHeight) scrolls.push(name); };
    setStep('home'); fits('home');
    for (const m of MODES.map(m => m.id)) { mode = m; setStep('engine'); fits('engine (' + m + ')'); setStep('track'); fits('track (' + m + ')'); }
    mode = mode0; setStep('engine');
    const cards = document.querySelectorAll('#chars .card').length;
    const down = (sel, get) => {   // the down arrow goes to the card straight below, the up arrow comes back
      const list = () => [...document.querySelectorAll(sel)], box = () => { const ls = list(), id = get(); return (ls.find(e => +e.dataset.i === id) || ls[id]).getBoundingClientRect(); }, i = get(), a = box();
      menuNav(0, 1); const b = box(); menuNav(0, -1);
      return b.top > a.top && Math.abs(b.left - a.left) < a.width / 2 && get() === i;
    };
    selChar = 1; const engRows = down('#chars .card', () => selChar);
    mode = 'single'; setStep('track'); selTrack = 1; const trkRows = down('#tracks .trk', () => selTrack);
    mode = mode0; toMenu();
    const cut = [], over = (id, fit) => {   // a page over the menu: never cut off at the top, out of reach; the options also fit
      const el = $(id); el.scrollTop = 0; const top = el.getBoundingClientRect().top;
      if ([...el.children].some(c => c.getBoundingClientRect().top < top - 0.5)) cut.push(id);
      if (fit && el.scrollHeight > el.clientHeight) scrolls.push(id); el.style.display = 'none';
    };
    $('opts').style.display = 'flex'; over('opts', true); $('tctl').style.display = 'flex'; over('tctl', true); $('howto').style.display = 'flex'; over('howto'); showHof(1, 'races'); over('hof');
    showAch(); over('ach'); showJuke(); over('juke'); stopJukebox();
    showGallery();
    const imgs = [...document.querySelectorAll('#galGrid .gcard img')].filter(i => i.src.startsWith('data:image/')).length;
    over('gallery');
    const opts = ['gfx', 'qual', 'fxo', 'autoq', 'fpsc'].map(id => document.querySelectorAll('#' + id + ' .trk').length);
    return { ok: cards === CHARS.length && !scrolls.length && !cut.length && engRows && trkRows && imgs === CHARS.length && opts.every(n => n >= 2),
      info: `${cards} engine cards, ${scrolls.length ? 'scrolling on a phone held sideways: ' + scrolls.join(', ') : 'every screen, the options and the touch controls fit a phone held sideways'}, ` +
        (cut.length ? 'top cut off: ' + cut.join(', ') + ', ' : '') +
        `up and down ${engRows && trkRows ? 'go row by row' : 'miss the row below on the ' + (engRows ? 'track' : 'engine') + ' screen'}, ${imgs} gallery portraits, option buttons ${opts.join('/')}` };
  }],

  ['The home screen fits a laptop\'s window', inNode(async page => {
    // a browser window on a laptop or a tablet held sideways, the screen less the browser's bars and the taskbar. In one column the
    // home screen needed about 720 px, 835 with both resume buttons: its bottom row of buttons went out of sight
    return homeFits(page, [[1280, 577], [1366, 625], [1280, 689], [1536, 721], [1440, 789], [1470, 845], [1024, 700], [800, 600]]);
  })],

  ['The home screen fits a phone held upright', inNode(async page => {
    // a phone's screen less the bars of Safari or Chrome (an iPhone SE, mini, 13 and Pro Max, small and large Androids), and an iPhone 13
    // opened from its home screen. The home screen needed about 780 px, 935 with both resume buttons: most phones had to scroll
    return homeFits(page, [[320, 568], [360, 560], [375, 548], [375, 629], [390, 664], [430, 739], [360, 780], [412, 839], [390, 797]]);
  })],

  ['The game can go on a phone\'s home screen', inNode(async page => {
    // the manifest and the icons that the page names: an iPhone shows the apple-touch-icon, Android and computers the manifest's.
    // Each must be a PNG of its stated size without transparency, which an iPhone fills with black
    const page0 = require('url').fileURLToPath(GAME), root = path.dirname(page0), html = fs.readFileSync(page0, 'utf8'), bad = [];   // the page checked (GAME_FILE)
    const named = rel => (html.match(new RegExp(`<link rel="${rel}" href="([^"]+)"`)) || [])[1];
    const file = named('manifest'), touch = named('apple-touch-icon');
    if (!file) return { ok: false, info: 'the page names no manifest' };
    let m; try { m = JSON.parse(fs.readFileSync(path.join(root, file), 'utf8')); } catch (e) { return { ok: false, info: `${file}: ${e.message}` }; }
    for (const k of ['name', 'short_name', 'start_url', 'display', 'background_color', 'theme_color']) if (!m[k]) bad.push(`${file} has no ${k}`);
    if (m.display !== 'standalone') bad.push(`its display is ${m.display}: an iPhone honours only standalone`);
    const icons = (m.icons || []).map(i => [i.src, i.sizes]);
    for (const s of ['192x192', '512x512']) if (!icons.some(([, z]) => z === s)) bad.push(`${file} has no ${s} icon`);
    if (touch) icons.push([touch, '180x180']); else bad.push('the page names no apple-touch-icon');
    for (const [src, sizes] of icons) {
      if (!fs.existsSync(path.join(root, src))) { bad.push(`${src} is missing`); continue; }
      const r = await page.evaluate(async url => {
        const img = new Image(); img.src = url; await img.decode();
        const c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight;
        const g = c.getContext('2d'); g.drawImage(img, 0, 0); const d = g.getImageData(0, 0, c.width, c.height).data;
        let clear = 0; for (let i = 3; i < d.length; i += 4) if (d[i] < 255) clear++;
        return { size: c.width + 'x' + c.height, clear };
      }, 'data:image/png;base64,' + fs.readFileSync(path.join(root, src)).toString('base64'));
      if (r.size !== sizes) bad.push(`${src} is ${r.size}, not ${sizes}`);
      if (r.clear) bad.push(`${src} has ${r.clear} see-through pixels`);
    }
    return { ok: !bad.length, info: bad.length ? bad.join('; ') :
      `${file}: "${m.short_name}", ${m.display}; ${icons.map(([s, z]) => `${s.split('/').pop()} ${z}`).join(', ')}: each a PNG of its size, without transparency` };
  })],

  ['A shared link shows the game\'s name, a line about it and a picture', inNode(async page => {
    // what a message, a chat or a social network shows of a link to the game. They read the page's tags without running it and need
    // whole addresses: the game's, the one README.md gives, and its picture's, a file of the game's own there. The picture must be of its
    // stated size, 1.91 to 1 as they show it, and at most 300 KB: WhatsApp shows none past 600 KB, and past 300 KB by some accounts
    const page0 = require('url').fileURLToPath(GAME), root = path.dirname(page0), html = fs.readFileSync(page0, 'utf8'), bad = [];   // the page checked (GAME_FILE)
    const tag = (attr, key) => (html.match(new RegExp(`<meta ${attr}="${key}" content="([^"]*)">`)) || [])[1];
    const og = key => tag('property', 'og:' + key), title = (html.match(/<title>([^<]*)<\/title>/) || [])[1];
    for (const k of ['type', 'url', 'title', 'description', 'image', 'image:width', 'image:height', 'image:alt']) if (!og(k)) bad.push(`the page has no og:${k}`);
    if (bad.length) return { ok: false, info: bad.join('; ') };
    if (og('title') !== title) bad.push(`og:title "${og('title')}" is not the page's title "${title}"`);
    if (tag('name', 'description') !== og('description')) bad.push('its description is not og:description');
    if (tag('name', 'twitter:card') !== 'summary_large_image') bad.push('its twitter:card is not summary_large_image, which shows the picture large');
    const url = og('url'), image = og('image'), readme = fs.readFileSync(path.join(__dirname, '..', 'README.md'), 'utf8');
    if (!/^https:\/\/[^/]+\/(.+\/)?$/.test(url)) bad.push(`og:url ${url} is not a whole https address of a folder`);
    if (!readme.includes(`**${url}**`)) bad.push(`og:url ${url} is not the address README.md gives`);
    const rel = image.startsWith(url) ? image.slice(url.length) : null, file = rel && path.join(root, rel);
    if (!rel) bad.push(`og:image ${image} is not under og:url ${url}`);
    else if (!fs.existsSync(file)) bad.push(`${rel}, og:image, is missing`);
    else {
      const kb = fs.statSync(file).size / 1024, [w, h] = await page.evaluate(async url => {
        const img = new Image(); img.src = url; await img.decode(); return [img.naturalWidth, img.naturalHeight];
      }, 'data:image/jpeg;base64,' + fs.readFileSync(file).toString('base64'));
      if (`${w}x${h}` !== `${og('image:width')}x${og('image:height')}`) bad.push(`${rel} is ${w}x${h}, not ${og('image:width')}x${og('image:height')}`);
      if (Math.abs(w / h - 1.91) > 0.02) bad.push(`${rel} is ${(w / h).toFixed(2)} to 1, not 1.91`);
      if (kb > 300) bad.push(`${rel} weighs ${Math.round(kb)} KB, over 300`);
      if (!bad.length) return { ok: true, info: `"${title}", a line of ${og('description').length} characters and ${rel}, ${w}x${h} in ${Math.round(kb)} KB, at ${url}` };
    }
    return { ok: false, info: bad.join('; ') };
  })],

  ['The game opens without a network, once opened online', inNode(async page => {
    // served as GitHub serves it, the page starts sw.js, which keeps a copy of every file the game loads. With the server stopped, as
    // without a network, the game must open from that copy; back online, a changed page must arrive at once, not the copy
    const http = require('http'), root = path.dirname(require('url').fileURLToPath(GAME)), at = '/game/';   // the page checked (GAME_FILE)
    const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
    const serve = (port, change) => new Promise(ok => {
      const s = http.createServer((req, res) => {
        let f = decodeURIComponent(new URL(req.url, 'http://x').pathname);
        if (!f.startsWith(at)) { res.writeHead(404); return res.end(); }
        f = f.slice(at.length); if (f === '' || f.endsWith('/')) f += 'index.html';
        const file = path.join(root, f);
        if (!file.startsWith(root + path.sep) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); return res.end(); }
        let body = fs.readFileSync(file); if (change && f === 'index.html') body = change(String(body));
        res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-cache' }); res.end(body);
      });
      s.listen(port, '127.0.0.1', () => ok(s));
    });
    const stop = s => new Promise(ok => { s.close(ok); s.closeAllConnections(); });
    let server = await serve(0);
    const port = server.address().port, url = `http://127.0.0.1:${port}${at}`, errors = [], loaded = new Set();
    const browser = await launchBrowser();   // a browser of its own: a second page in the game's, once closed, leaves Firefox refusing it full screen
    try {
      const ctx = await browser.newContext({ viewport: { width: 640, height: 360 } });
      await ctx.addInitScript(() => localStorage.setItem('ssr_settings', JSON.stringify({ quality: 'low' })));
      const p = await ctx.newPage();
      p.on('pageerror', e => errors.push(String(e))); p.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
      p.on('request', r => { if (r.url().startsWith(url)) loaded.add(r.url().split('?')[0]); });
      const home = timeout => p.waitForFunction(() => typeof CHARS !== 'undefined' && typeof PERF !== 'undefined' && $('mHome').classList.contains('on'), null, { timeout })
        .then(() => p.evaluate(() => { window.requestAnimationFrame = () => 0; }));   // then the game loop stops, as in the other checks
      await p.goto(url, { waitUntil: 'commit' }); await home(120000);
      const sw = await p.evaluate(async () => {
        if (!('serviceWorker' in navigator)) return null;
        for (let i = 0; i < 300 && !navigator.serviceWorker.controller; i++) await new Promise(r => setTimeout(r, 100));   // up to 30 s: a page without sw.js never gets one
        const kept = []; for (const k of await caches.keys()) for (const r of await (await caches.open(k)).keys()) kept.push(r.url);
        return { controlled: !!navigator.serviceWorker.controller, kept };
      });
      if (!sw) return { ok: false, info: `${BROWSER_NAME} offers no service workers to the page` };
      if (!sw.controlled) return { ok: false, info: 'served over HTTP, the page did not come under sw.js: no copy is kept' };
      const used = [...loaded].filter(u => !u.endsWith('/sw.js')), missing = used.filter(u => !sw.kept.includes(u)).map(u => u.slice(url.length) || './');
      if (missing.length) return { ok: false, info: `the game loads files that sw.js does not keep (add them to its FILES): ${missing.join(', ')}` };
      await stop(server); errors.length = 0;
      try { await p.reload({ waitUntil: 'commit' }); await home(30000); } catch (e) { return { ok: false, info: `with the server stopped, the game does not open: ${e.message.split('\n')[0]}` }; }
      if (errors.length) return { ok: false, info: `with the server stopped, the game opens with errors: ${errors.join(' / ')}` };
      server = await serve(port, html => html.replace('<head>', '<head><meta name="changed" content="yes">'));
      await p.reload({ waitUntil: 'domcontentloaded' });
      if (!await p.evaluate(() => !!document.querySelector('meta[name=changed]'))) return { ok: false, info: 'back online, the page came from the copy, not from the server where it changed' };
      return { ok: true, info: `served over HTTP, sw.js kept the ${used.length} files the game loaded (${sw.kept.length} in all); with the server stopped, the game opened from that copy without an error; back online, a changed page arrived at once` };
    } finally { await browser.close(); if (server.listening) await stop(server); }
  })],

  ['On an iPhone, the game fills the screen and keeps clear of its edges', inNode(async page => {
    // the page fills an iPhone's screen (viewport-fit=cover): the 3D view goes behind its notch or island and its home bar, the menus and
    // the pages stay within the edges it keeps clear. The race display has its own check, with the same iPhones, in the phone check
    const size = page.viewportSize(), bad = [];
    try {
      const home = await homeFits(page, IPHONES);
      if (!home.ok) bad.push('the home screen: ' + home.info);
      await page.evaluate(() => { showHof(1, 'races'); showGallery(); $('hof').style.display = $('gallery').style.display = 'none'; });   // built once
      for (const [w, h, e, name] of IPHONES) {
        await page.setViewportSize({ width: w, height: h }); await edges(page, e);
        const out = await page.evaluate(([safe, sideways]) => {
          dispatchEvent(new Event('resize'));
          const out = [], gl = $('gl').getBoundingClientRect();
          if (gl.left > 0.5 || gl.top > 0.5 || gl.right < innerWidth - 0.5 || gl.bottom < innerHeight - 0.5) out.push('the 3D view does not cover the screen');
          const within = (root, name, fit) => {   // what a screen shows: within the sides, below the top edge and, when it must fit, without scrolling
            root.scrollTop = 0; let worst = 0, who = '';
            for (const el of root.querySelectorAll('*')) {
              if (el instanceof SVGElement && !(el instanceof SVGSVGElement)) continue;   // a drawing's parts: the drawing is enough
              const b = el.getBoundingClientRect(); if (b.width < 1 || b.height < 1) continue;
              const past = Math.max(safe.l - b.left, b.right - safe.r, safe.t - b.top);
              if (past > worst) { worst = past; who = el.id ? '#' + el.id : el.tagName.toLowerCase() + (typeof el.className === 'string' && el.className ? '.' + el.className.split(' ')[0] : ''); }
            }
            if (worst > 0.5) out.push(`${name}: ${who} ${Math.round(worst)} px past the edge`);
            if (fit && root.scrollHeight > root.clientHeight) out.push(`${name} scrolls ${root.scrollHeight - root.clientHeight} px`);
          };
          const mode0 = mode;
          for (const m of MODES.map(m => m.id)) { mode = m; setStep('engine'); within($('menu'), `the engine screen (${m})`, sideways); setStep('track'); within($('menu'), `the track screen (${m})`, sideways); }
          mode = mode0; setStep('home');
          $('askText').textContent = 'Clear the Hall of Fame and the ghosts?';
          showAch(); $('ach').style.display = 'none'; showJuke(); stopJukebox(); $('juke').style.display = 'none';
          for (const id of ['opts', 'tctl', 'howto', 'hof', 'ach', 'juke', 'gallery', 'pause', 'ask', 'results']) {
            const el = $(id); el.style.display = 'flex'; syncClouds(); within(el, '#' + id, sideways && (id === 'opts' || id === 'tctl')); el.style.display = 'none';
          }
          return out;
        }, [safeBox(w, h, e), w > h]);
        for (const x of out) bad.push(`${sizeName(w, h, name)}: ${x}`);
      }
      if (BROWSER === 'chromium') {   // Chromium can give the page an iPhone's edges itself, as Safari does: the page must take them up
        const cdp = await page.context().newCDPSession(page);
        try {
          await page.setViewportSize({ width: 844, height: 390 }); await edges(page, null);
          await cdp.send('Emulation.setSafeAreaInsetsOverride', { insets: { top: 0, left: 47, right: 47, bottom: 21 } });
          const got = await page.evaluate(() => {
            dispatchEvent(new Event('resize')); const g = $('game'), shown = g.style.display; g.style.display = 'block';
            const m = getComputedStyle($('menu')), b = g.getBoundingClientRect(); g.style.display = shown;
            return { menu: [m.paddingTop, m.paddingRight, m.paddingBottom, m.paddingLeft].join(' '), game: [b.left, b.top, b.right, b.bottom].map(Math.round).join(' ') };
          });
          if (got.menu !== '0px 47px 21px 47px' || got.game !== '47 0 797 369')
            bad.push(`with an iPhone 13's edges from Chromium itself, the menu keeps ${got.menu} clear (not 0px 47px 21px 47px) and the race display spans ${got.game} (not 47 0 797 369)`);
        } finally { await cdp.send('Emulation.setSafeAreaInsetsOverride', { insets: {} }); await cdp.detach(); }   // detaching alone keeps the edges
      }
    } finally {
      await edges(page, null); await page.setViewportSize(size);
      await page.evaluate(() => { dispatchEvent(new Event('resize')); toMenu(); });
    }
    return { ok: !bad.length, info: bad.length ? bad.slice(0, 5).join('; ') + (bad.length > 5 ? ` and ${bad.length - 5} more` : '') :
      `${IPHONES.length} iPhones, sideways and upright: the 3D view covers the screen; the home screen (with and without both resume buttons), the engine and track screens of every mode, ` +
      'the options, the touch controls, the help, the Hall of Fame, the gallery, the pause, a question and the results stay within the edges the iPhone keeps clear; sideways, the menu screens, the options and the touch controls fit without scrolling' +
      (BROWSER === 'chromium' ? '; given an iPhone 13\'s edges by Chromium itself, the page keeps them clear' : '') };
  })],

  ['The keyboard and a controller reach every page', () => {
    toMenu(); const mode0 = mode, cam0 = settings.cam, diff0 = diff, trk0 = selTrack, missed = [];
    const key = code => { dispatchEvent(new KeyboardEvent('keydown', { code })); dispatchEvent(new KeyboardEvent('keyup', { code })); };
    const cur = () => document.querySelector('.cur'), on = sel => () => !!cur() && !!cur().closest(sel);
    const until = (press, ok, n = 14) => { for (let k = 0; k < n && !ok(); k++) press(); return ok(); };
    const want = (ok, what) => { if (!ok) missed.push(what); };
    // the arrows: from the modes down to the buttons below them, along to OPTIONS; Enter opens it, an option changes, Escape comes back
    mode = 'single'; setStep('home');
    want(until(() => key('ArrowDown'), on('#mHome .btns')) && until(() => key('ArrowRight'), () => cur() === $('optsBtn'), 8), 'the buttons below the modes');
    key('Enter'); want($('opts').style.display === 'flex', 'OPTIONS with Enter');
    want(until(() => key('ArrowDown'), on('#camd')) && (key('ArrowRight'), settings.cam !== cam0), 'an option');
    // down to Touch controls, Enter opens them over the options, an option changes, Escape comes back to the options, the cursor where it was
    const swap0 = settings.swap;
    want(until(() => key('ArrowDown'), () => cur() === $('tctlBtn'), 3) && (key('Enter'), $('tctl').style.display === 'flex') &&
      until(() => key('ArrowDown'), on('#swap'), 3) && (key('ArrowRight'), settings.swap !== swap0), 'the touch controls');
    key('Escape'); want($('tctl').style.display === 'none' && $('opts').style.display === 'flex' && cur() === $('tctlBtn') && !$('game').classList.contains('preview'),
      'the way back from the touch controls');
    if (settings.swap !== swap0) { settings.swap = swap0; saveSettings(); }
    key('Escape'); want($('opts').style.display === 'none' && cur() === $('optsBtn'), 'the way back from the options');
    if (settings.cam !== cam0) { settings.cam = cam0; saveSettings(); }
    want(until(() => key('ArrowLeft'), () => cur() === $('hofBtn'), 8), 'HALL OF FAME');
    key('Enter'); const t0 = hofTrack; key('ArrowDown'); key('ArrowRight');
    want($('hof').style.display === 'flex' && hofTrack !== t0, 'a Hall of Fame track'); key('Escape');
    mode = 'single'; setStep('track');   // going down through the modes chose another one
    want(until(() => key('ArrowDown'), on('#diffs'), 6) && (key('ArrowRight'), diff !== diff0), 'the difficulty');
    diff = diff0; selTrack = trk0;
    launchRace(); key('Escape'); key('ArrowRight'); key('ArrowRight');   // the pause page: along to QUIT TO MENU
    want(paused && cur() === $('pQuit'), 'the pause buttons'); key('Enter'); want(state === 'menu', 'QUIT TO MENU with Enter');
    // a controller: the D-pad down to the buttons, A opens the page under the cursor, B closes it
    const pad = { connected: true, axes: [0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) };
    Object.defineProperty(navigator, 'getGamepads', { value: () => [pad], configurable: true });
    const btn = i => { pad.buttons[i].pressed = true; pollPad(); pad.buttons[i].pressed = false; pollPad(); };
    setStep('home');
    want(until(() => btn(13), on('#mHome .btns')) && (btn(0), !!openOverlay()) && (btn(1), !openOverlay()), 'a page with the A and B buttons');
    delete navigator.getGamepads; mode = mode0; toMenu();
    return { ok: !missed.length, info: missed.length ? 'out of reach: ' + missed.join(', ') :
      'the arrows and Enter reach the buttons below the modes, the options and the touch controls over them, the Hall of Fame, the difficulty and the pause buttons; A and B open and close a page' };
  }],

  ['A race pauses when the controller in use disconnects', () => {
    const pad = { connected: true, index: 0, axes: [0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) };
    const plug = on => Object.defineProperty(navigator, 'getGamepads', { value: () => on ? [pad] : [], configurable: true });
    const unplug = () => { plug(false); const e = new Event('gamepaddisconnected'); e.gamepad = pad; dispatchEvent(e); };
    const press = i => { pad.buttons[i].pressed = true; pollPad(); pad.buttons[i].pressed = false; pollPad(); };
    const mode0 = mode; mode = 'single'; launchRace();
    plug(true); press(0); unplug(); const inUse = paused, why = $('pWhy').textContent;   // A to go: the controller is in use
    setPaused(false); plug(true); press(0);
    dispatchEvent(new KeyboardEvent('keydown', { code: 'ArrowUp' })); dispatchEvent(new KeyboardEvent('keyup', { code: 'ArrowUp' }));   // then the keyboard takes over
    unplug(); const idle = paused; setPaused(true); const byHand = $('pWhy').textContent;
    delete navigator.getGamepads; mode = mode0; toMenu();
    return { ok: inUse && why.includes('Controller disconnected') && !idle && !byHand,
      info: `${inUse ? 'paused' : 'NOT PAUSED'} ${why ? 'with "' + why + '"' : 'WITHOUT A WORD'} when the controller in use disconnects, ${idle ? 'PAUSED' : 'not paused'} once the keyboard has taken over${byHand ? ', and the message STAYS on a pause by hand' : ''}` };
  }],

  ['A hidden page pauses the race and makes no sound', async () => {
    initAudio(); toMenu();
    const hide = h => { Object.defineProperty(document, 'hidden', { value: h, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); };
    const sound = async want => { for (let i = 0; i < 400 && AC.state !== want; i++) await new Promise(r => setTimeout(r, 50)); return AC.state; };   // up to 20 s (5 s was too short twice for Firefox on GitHub): on a busy machine the sound takes a while to stop or come back
    const menu = [await sound('running')]; hide(true); menu.push(await sound('suspended')); hide(false); menu.push(await sound('running'));
    const mode0 = mode; mode = 'single'; launchRace(); hide(true); const racePaused = paused;
    const race = [await sound('suspended')]; hide(false); race.push(await sound('running'));
    delete document.hidden; mode = mode0; toMenu();
    const ok = menu.join() === 'running,suspended,running' && racePaused && race.join() === 'suspended,running';
    return { ok, info: ok ? 'the sound stops while the page is hidden and comes back with it, on the menu and in a race, which pauses' :
      `the sound on the menu ${menu.join(' > ')}; a race ${racePaused ? 'paused' : 'NOT PAUSED'}, its sound ${race.join(' > ')}` };
  }],

  ['A controller player is told how to turn the sound on', async () => {
    initAudio(); toMenu(); setStep('home');
    const note = $('soundHint'); if (!note) return { ok: false, info: 'no note on the home screen' };
    const pad = { connected: true, index: 0, axes: [0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) };
    Object.defineProperty(navigator, 'getGamepads', { value: () => [pad], configurable: true });
    const press = i => { pad.buttons[i].pressed = true; pollPad(); pad.buttons[i].pressed = false; pollPad(); };   // Y: shows nothing on the home screen (a knock for the hidden mode, which takes seven)
    const shown = () => !note.hidden && note.getClientRects().length > 0, wait = ms => new Promise(r => setTimeout(r, ms));
    const sound = async want => { for (let i = 0; i < 400 && AC.state !== want; i++) await wait(50); return AC.state; };   // up to 20 s, as above
    await sound('running'); press(3); const whilePlaying = shown();
    // as in a browser nobody has typed on or clicked yet: it holds the sound back, whatever the controller does
    Object.defineProperty(navigator, 'userActivation', { value: { hasBeenActive: false, isActive: false }, configurable: true });
    await AC.suspend(); AC.resume = () => new Promise(() => {});
    press(3); await wait(200); const held = shown();
    delete AC.resume; delete navigator.userActivation;
    dispatchEvent(new KeyboardEvent('keydown', { code: 'ShiftLeft' })); dispatchEvent(new KeyboardEvent('keyup', { code: 'ShiftLeft' }));
    const afterKey = shown(), back = await sound('running');
    delete navigator.getGamepads;
    return { ok: !whilePlaying && held && !afterKey && back === 'running',
      info: `the note ${held ? 'shows' : 'does NOT show'} while the browser holds the sound back from a controller${whilePlaying ? ', and SHOWS while the sound plays' : ''}, ${afterKey ? 'STAYS' : 'goes'} after a key press, and the sound is then ${back}` };
  }],

  ['The track screen answers at once and builds its scenery once the choice rests', async () => {
    const wait = ms => new Promise(r => setTimeout(r, ms));
    const key = code => { dispatchEvent(new KeyboardEvent('keydown', { code })); dispatchEvent(new KeyboardEvent('keyup', { code })); };
    toMenu(); mode = 'single'; setStep('track'); await wait(400);
    const t0 = selTrack, before = T.def, build0 = buildWorld; let builds = 0;
    buildWorld = function () { builds++; return build0.apply(this, arguments); };
    key('ArrowRight'); key('ArrowRight'); key('ArrowRight');
    const moved = selTrack !== t0, atOnce = builds, sameScenery = T.def === before;
    await wait(500);
    const later = builds - atOnce, follows = T.def === TRACKS[selTrack];
    buildWorld = build0; selTrack = t0; toMenu();
    return { ok: moved && atOnce === 0 && sameScenery && later === 1 && follows,
      info: `three quick presses ${moved ? 'move the choice' : 'do NOT move the choice'} and build the scenery ${atOnce} time(s) at once; a moment later it is built ${later} time(s), ${follows ? 'for the chosen track' : 'for ANOTHER track'}` };
  }],

  ['The game asks its questions in a page of its own', async () => {
    const key = code => { dispatchEvent(new KeyboardEvent('keydown', { code })); dispatchEvent(new KeyboardEvent('keyup', { code })); };
    const pad = { connected: true, index: 0, axes: [0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) };
    Object.defineProperty(navigator, 'getGamepads', { value: () => [pad], configurable: true });
    const press = i => { pad.buttons[i].pressed = true; pollPad(); pad.buttons[i].pressed = false; pollPad(); };   // 0 A, 1 B, 13 down, 15 right
    const store = Object.entries(localStorage), hof = hofData, confirm0 = window.confirm, launch0 = launchRace;
    let boxes = 0, races = 0; window.confirm = () => { boxes++; return false; }; launchRace = () => { races++; };
    const asking = () => openOverlay() === 'ask', cur = () => { const c = document.querySelector('.cur'); return c ? c.id : ''; };
    const bad = [];
    // a saved season, and START with the keyboard: the question opens on CANCEL; Enter on it, or Escape, keep the season; the other button starts a new one
    toMenu(); mode = 'season'; newSeason(); saveSeason(3); setStep('track');
    const kept = () => !asking() && races === 0 && menuStep === 'track' && loadSeason('season') && loadSeason('season').round === 3;
    key('Enter'); if (!asking() || cur() !== 'askNo' || !/saved season/.test($('askText').textContent)) bad.push('START asks NOT on CANCEL');
    key('Enter'); if (!kept()) bad.push('CANCEL does NOT keep the season');
    key('Enter'); key('Escape'); if (!kept()) bad.push('Escape does NOT keep the season');
    key('Enter'); key('ArrowRight'); if (cur() !== 'askYes') bad.push('the cursor does NOT go to the other button');
    key('Enter'); if (asking() || races !== 1 || season.round !== 0) bad.push('START A NEW SEASON does NOT start one');
    // the records from the options page with a controller: B and CANCEL keep them, the other button deletes them; the options stay open, the cursor where it was
    localStorage.setItem(ghostKey(0), 'a ghost'); toMenu(); setStep('home'); $('optsBtn').click();
    for (let i = 0; i < 40 && cur() !== 'clearRec'; i++) press(13);
    const there = () => openOverlay() === 'opts' && cur() === 'clearRec', ghost = () => localStorage.getItem(ghostKey(0)) === 'a ghost';
    press(0); if (!asking() || cur() !== 'askNo' || $('opts').style.display !== 'flex') bad.push('CLEAR does NOT ask over the options, on CANCEL');
    press(1); if (!there() || !ghost()) bad.push('B does NOT keep the records and go back to the options');
    press(0); press(0); if (!there() || !ghost()) bad.push('CANCEL does NOT keep the records and go back to the options');
    press(0); press(15); press(0); if (!there() || ghost()) bad.push('DELETE does NOT delete the records and go back to the options');
    if (boxes) bad.push(`the browser's own box opened ${boxes} time(s)`);
    window.confirm = confirm0; launchRace = launch0; delete navigator.getGamepads; closeOverlay(); closeOverlay(); navReset();
    localStorage.clear(); for (const [k, v] of store) localStorage.setItem(k, v); hofData = hof; recCache.ti = -1; season = null; toMenu();
    return { ok: !bad.length, info: bad.length ? bad.join('; ') : 'a new season with the keyboard and the records with a controller: the question opens on CANCEL, Escape, B and CANCEL keep, the other button goes on, never the browser\'s own box' };
  }],

  ['The letter keys follow the keyboard, a French one too', async () => {
    const press = (code, key) => { dispatchEvent(new KeyboardEvent('keydown', { code, key })); dispatchEvent(new KeyboardEvent('keyup', { code, key })); };
    const bad = [], music = () => musicOn, flips = (code, key) => { const m = music(); press(code, key); return music() !== m; };
    initAudio(); toMenu(); const m0 = music();
    if (!flips('Semicolon', 'm')) bad.push('the key marked M on a French keyboard does NOT turn the music off');
    if (flips('KeyM', ',')) bad.push('the key marked , on a French keyboard turns the music off');
    if (!flips('KeyM', 'ь')) bad.push('M on a keyboard without Latin letters does NOT turn the music off');
    if (!flips('KeyM', 'm')) bad.push('M on an English keyboard does NOT turn the music off');
    if (music() !== m0) toggleMusic();
    // in a race, on a Dvorak keyboard: P sits where R is on an English one, R where O is, H where J is, C where I is
    const reset0 = playerReset, whistle0 = playerWhistle; let resets = 0, whistles = 0;
    playerReset = () => resets++; playerWhistle = () => whistles++;
    mode = 'single'; launchRace(); for (let i = 0; i < 60 * 5; i++) update(1 / 60);
    press('KeyR', 'p'); const pausedByP = paused; press('Escape', 'Escape');
    if (!pausedByP || resets) bad.push(`P ${pausedByP ? 'pauses' : 'does NOT pause'}${resets ? ' and puts the engine back on the track' : ''}`);
    press('KeyO', 'r'); press('KeyJ', 'h'); if (resets !== 1 || whistles !== 1) bad.push(`R puts back ${resets} time(s), H whistles ${whistles} time(s)`);
    dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyI', key: 'c' })); readInput(); const looks = input.look;
    dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyI', key: 'C' })); readInput(); const stops = !input.look;   // let go with Shift held: still the same key
    if (!looks || !stops) bad.push(`C held ${looks ? 'looks back' : 'does NOT look back'}${stops ? '' : ' and goes on once let go'}`);
    playerReset = reset0; playerWhistle = whistle0; toMenu();
    // the help writes the driving keys as the keyboard has them, where the browser tells (ZQSD on a French one)
    if (typeof showKeyLetters !== 'function') bad.push('the help does NOT learn the keyboard\'s letters');
    else {
      Object.defineProperty(navigator, 'keyboard', { value: { getLayoutMap: async () => new Map([['KeyW', 'z'], ['KeyA', 'q'], ['KeyS', 's'], ['KeyD', 'd']]) }, configurable: true });
      await showKeyLetters(); const fr = [...document.querySelectorAll('.wasd')].map(e => e.textContent);
      delete navigator.keyboard; await showKeyLetters(); const back = [...document.querySelectorAll('.wasd')].map(e => e.textContent);
      if (fr.length < 2 || fr.some(w => w !== 'ZQSD') || back.some(w => w !== 'WASD')) bad.push(`the help writes ${fr.join(', ') || 'nothing'} for a French keyboard, then ${back.join(', ')}`);
    }
    return { ok: !bad.length, info: bad.length ? bad.join('; ') : 'M, P, R, H and C go by the letter typed (French, Dvorak, Cyrillic keyboards), and the help writes ZQSD for a French keyboard' };
  }],

  ['On a phone, upright or sideways, nothing on the race display overlaps', inNode(async page => {
    const size = page.viewportSize(), bad = [];
    const SIZES = [[320, 568], [360, 780], [375, 667], [390, 844], [430, 932],   // upright
      [568, 290], [640, 304], [780, 340], [800, 304], [844, 350], [915, 380],   // sideways, under the browser's bars
      [568, 320], [844, 390], [400, 340], [450, 360],   // sideways, and a split screen
      ...IPHONES];   // iPhones, the page filling the screen: within the edges it keeps clear
    try {
      for (const m of ['single', 'trial']) for (const when of ['countdown', 'go', 'race']) {
        await page.evaluate(([m, when]) => {   // on a touch screen, with the frame counter on, as after a lap: the race with two lines of information, the time trial (no place) with four
          touchMode = true; $('fps').hidden = false; $('fps').textContent = '60 fps';
          if (when === 'countdown') {
            toMenu(); mode = m; selChar = 0; selTrack = 0; launchRace(); lastLap = bestLap = 39.61;
            if (m === 'trial') { window.__rec = getRecCached; getRecCached = () => ({ total: 118.42, lap: 38.95 }); ghost = { t: 118.42, ci: 1, d: [0, 0, 0, 0, 0, 0], laps: [] }; }
          }
          if (when === 'go') for (let i = 0; i < 60 * 3 && $('msg').textContent !== 'GO!'; i++) update(1 / 60);   // GO!, with the lights green
          else for (let i = 0; i < 60 * (when === 'countdown' ? 2.2 : 4); i++) update(1 / 60);
        }, [m, when]);
        for (const [w, h, e, name] of SIZES) {
          await page.setViewportSize({ width: w, height: h }); await edges(page, e);
          const over = await page.evaluate(([when, safe]) => {
            dispatchEvent(new Event('resize'));
            if (when === 'go') $('msg').textContent = 'GO!';   // the game takes it away after 0.9 s, and the sizes take longer
            const ids = ['item', 'tPause', 'map', 'musicBtn', 'fps', 'lap', 'time', 'info', 'pos', 'speed', 'lights', 'tWhistle', 'tItem', 'tDrift', 'tBrake', 'tLeft', 'tRight', 'tStick'].concat(when === 'race' ? [] : ['msg']);
            const box = el => {   // the countdown: as wide as its text, not its line across the screen, and as high as that line, not its font, whose height differs between fonts
              const b = el.getBoundingClientRect(); if (el.id !== 'msg') return b;
              const r = document.createRange(); r.selectNodeContents(el); const t = r.getBoundingClientRect(); return { left: t.left, right: t.right, top: b.top, bottom: b.bottom };
            };
            const was = { steer: settings.steer, swap: settings.swap }, out = [];
            // the joystick, then ◀ ▶ (the screen's sides: the same without them), each as they come, then with Swap sides: on the right, the other buttons on the left
            for (const [steer, swap] of [['stick', false], ['stick', true], ['buttons', false], ['buttons', true]]) {
              settings.steer = steer; settings.swap = swap; posPopT = 0.3; hud(0);   // the place at its biggest, in the short pop that shows it changed
              const rs = ids.map(id => [id, $(id)]).filter(([, el]) => el && getComputedStyle(el).display !== 'none' && el.getClientRects().length && (el.id !== 'msg' || el.textContent !== '')).map(([id, el]) => [id, box(el)]);
              if (!rs.some(([id]) => id === (steer === 'stick' ? 'tStick' : 'tLeft'))) out.push(`${steer === 'stick' ? 'the joystick' : '◀'} does not show`);
              const say = x => out.push((steer === 'stick' ? 'joystick, ' : '◀ ▶, ') + (swap ? 'sides swapped, ' : '') + x);
              for (let i = 0; i < rs.length; i++) for (let j = i + 1; j < rs.length; j++) {
                const [n, a] = rs[i], [m, b] = rs[j], dx = Math.min(a.right, b.right) - Math.max(a.left, b.left), dy = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
                if (dx > 0.5 && dy > 0.5) say(`${n} and ${m} overlap ${Math.round(dx)}x${Math.round(dy)} px`);
              }
              for (const [n, b] of rs) { const past = Math.max(safe.l - b.left, b.right - safe.r, safe.t - b.top, b.bottom - safe.b); if (past > 0.5) say(`${n} ${Math.round(past)} px past the edge`); }
            }
            Object.assign(settings, was); posPopT = 0; hud(0);
            return out;
          }, [when, safeBox(w, h, e)]);
          if (over.length) bad.push(`${m === 'trial' ? 'time trial' : 'race'}, ${when === 'race' ? '' : when === 'go' ? 'GO!, ' : 'countdown, '}${sizeName(w, h, name)}: ${over.join(', ')}`);
        }
        await page.setViewportSize(size);
      }
    } finally {
      await edges(page, null); await page.setViewportSize(size);
      await page.evaluate(() => { if (window.__rec) getRecCached = __rec; touchMode = false; $('fps').hidden = true; toMenu(); dispatchEvent(new Event('resize')); });
    }
    return { ok: !bad.length, info: bad.length ? bad.join('; ') : 'upright (320 to 430 px wide), sideways under the browser\'s bars (290 to 380 px high) or not, in a split screen, and on ten iPhones filling their screens, during the countdown, at GO! and in the race, in a race with two lines of information and in a time trial with four, with the joystick or ◀ ▶, on the left or with the sides swapped: the touch buttons and the joystick, the pause and music buttons, the map, the item box, the start lights, the countdown and GO!, the information, the place at its biggest, the speed and the frame counter do not overlap, and stay within the window, on an iPhone within the edges it keeps clear' };
  })],

  ['A thumb slides from one touch button to the other of its pair', inNode(async page => {
    if (BROWSER !== 'chromium') return { skip: true, info: `only Chromium lets the tools slide a finger; in ${BROWSER_NAME} they can only tap` };
    const cdp = await page.context().newCDPSession(page), bad = [];
    const fingers = {}, send = type => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: Object.entries(fingers).map(([id, p]) => ({ id: +id, x: p.x, y: p.y })) });
    const settle = () => page.evaluate(() => new Promise(r => setTimeout(r, 60)));   // the browser hands moves over with its next frame
    const down = async (id, p) => { fingers[id] = p; await send('touchStart'); await settle(); }, move = (id, p) => { fingers[id] = p; return send('touchMove'); };
    const up = async id => { const p = fingers[id]; delete fingers[id]; await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [{ id: +id, x: p.x, y: p.y }] }); await settle(); };   // lifts the finger it names
    const slide = async (id, to) => { const from = fingers[id]; for (let i = 1; i <= 6; i++) await move(id, { x: from.x + (to.x - from.x) * i / 6, y: from.y + (to.y - from.y) * i / 6 }); await settle(); };
    const held = () => page.evaluate(() => Object.keys(touch).filter(k => touch[k]).join('+') || 'nothing');
    const expect = async (when, want) => { const got = await held(); if (got !== want) bad.push(`${when}: ${got} held, not ${want}`); };
    try {
      const at = await page.evaluate(() => {   // a race on a touch screen, with ◀ ▶; the item and the whistle only count their presses
        window.__steer = settings.steer; settings.steer = 'buttons';
        toMenu(); touchMode = true; mode = 'single'; selChar = 0; selTrack = 0; launchRace(); for (let i = 0; i < 30; i++) update(1 / 30);
        window.__real = { playerItem, playerWhistle }; window.__used = []; playerItem = () => __used.push('item'); playerWhistle = () => __used.push('whistle');
        const c = id => { const r = $(id).getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; };
        return { L: c('tLeft'), R: c('tRight'), D: c('tDrift'), B: c('tBrake'), I: c('tItem'), W: c('tWhistle'), mid: { x: innerWidth / 2, y: innerHeight / 2 } };
      });
      await down(1, at.L); await expect('a thumb on ◀', 'left');
      await slide(1, at.R); await expect('slid onto ▶', 'right');
      await slide(1, at.mid); await expect('slid off both', 'right');
      await slide(1, at.L); await expect('back onto ◀', 'left');
      await down(2, at.D); await expect('a second thumb on DRIFT', 'left+drift');
      await slide(2, at.B); await expect('the second slid onto BRAKE', 'left+brake');
      await slide(1, at.R); await expect('the first slid onto ▶', 'right+brake');
      await slide(2, at.I); await slide(2, at.W); await expect('the second slid over ITEM and WHISTLE', 'right+brake');
      await up(2); await expect('the second lifted', 'right');
      await up(1); await expect('both lifted', 'nothing');
      const used = await page.evaluate(() => __used.join(', ')); if (used) bad.push(`sliding over them used: ${used}`);
    } finally {
      for (const id of Object.keys(fingers)) await up(id);
      await page.evaluate(() => { if (window.__real) ({ playerItem, playerWhistle } = __real); if (window.__steer) settings.steer = __steer; touchMode = false; toMenu(); });
      await cdp.detach();
    }
    return { ok: !bad.length, info: bad.length ? bad.join('; ') : 'a thumb slides from ◀ to ▶ and back, and from DRIFT to BRAKE, with two thumbs at once; off the buttons it keeps its own, over ITEM and WHISTLE it uses neither, and lifted it lets go' };
  })],

  ['A thumb near ◀ ▶ steers, for the one on its side, and the screen\'s sides can steer instead', inNode(async page => {
    // ◀ ▶ sit on a larger pad parted between them: a thumb need not hit either. With Steering on Screen sides, ◀ ▶ go and either half
    // of the 3D view steers, the last thumb down deciding; DRIFT, on the right, keeps the turn of the thumb that steered and moved onto it
    // (slid, or lifted up to 0.4 s before), and the other buttons do not steer. With Swap sides, the same with ◀ ▶ on the right and DRIFT
    // on the left
    if (BROWSER !== 'chromium') return { skip: true, info: `only Chromium lets the tools slide a finger; in ${BROWSER_NAME} they can only tap` };
    const cdp = await page.context().newCDPSession(page), bad = [];
    const fingers = {}, send = type => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: Object.entries(fingers).map(([id, p]) => ({ id: +id, x: p.x, y: p.y })) });
    const settle = () => page.evaluate(() => new Promise(r => setTimeout(r, 60)));
    const down = async (id, p) => { fingers[id] = p; await send('touchStart'); await settle(); }, move = (id, p) => { fingers[id] = p; return send('touchMove'); };
    const up = async id => { const p = fingers[id]; delete fingers[id]; await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [{ id: +id, x: p.x, y: p.y }] }); await settle(); };
    const slide = async (id, to) => { const from = fingers[id]; for (let i = 1; i <= 6; i++) await move(id, { x: from.x + (to.x - from.x) * i / 6, y: from.y + (to.y - from.y) * i / 6 }); await settle(); };
    const held = () => page.evaluate(() => Object.keys(touch).filter(k => touch[k]).join('+') || 'nothing');
    const expect = async (when, want) => { const got = await held(); if (got !== want) bad.push(`${when}: ${got} held, not ${want}`); };
    const steerAs = s => page.evaluate(s => {   // the choice in the options, as a player makes it
      const b = document.querySelector(`#steer .trk[data-i="${s}"]`); if (!b) return { missing: true }; b.click(); update(1 / 30);
      return { saved: JSON.parse(localStorage.getItem('ssr_settings')).steer, arrows: ['tPad', 'tLeft', 'tRight'].filter(id => $(id) && $(id).getClientRects().length).length }; }, s);
    const swapAs = on => page.evaluate(on => {
      const b = document.querySelector(`#swap .trk[data-i="${on ? 'on' : 'off'}"]`); if (!b) return { missing: true }; b.click(); update(1 / 30);
      return { saved: JSON.parse(localStorage.getItem('ssr_settings')).swap }; }, on);
    const spots = () => {   // where to put a thumb, with the buttons where they are now
      const box = id => $(id).getBoundingClientRect(), c = id => { const r = box(id); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; };
      const L = box('tLeft'), R = box('tRight');
      return { L: c('tLeft'), R: c('tRight'), D: c('tDrift'), I: c('tItem'),
        belowL: { x: L.x + L.width / 2, y: Math.min(innerHeight - 2, L.bottom + 8) }, belowR: { x: R.x + R.width / 2, y: Math.min(innerHeight - 2, R.bottom + 8) },
        pastL: { x: L.left - 24, y: L.y + L.height / 2 }, pastR: { x: R.right + 24, y: R.y + R.height / 2 },
        gap: { x: (L.right + R.left) / 2 - 1, y: L.y + 4 }, mid: { x: innerWidth / 2, y: innerHeight / 2 },
        left: { x: innerWidth * 0.38, y: innerHeight * 0.85 }, right: { x: innerWidth * 0.62, y: innerHeight * 0.85 } };   // clear of the buttons on either side
    };
    let was;
    try {
      was = await page.evaluate(() => {   // a race on a touch screen, with the buttons as they come; the item only counts its presses
        const was = { steer: settings.steer, swap: settings.swap }; settings.steer = 'buttons'; settings.swap = false;
        toMenu(); touchMode = true; mode = 'single'; selChar = 0; selTrack = 0; launchRace(); for (let i = 0; i < 30; i++) update(1 / 30);
        window.__real = { playerItem }; window.__used = []; playerItem = () => __used.push('item');
        return was;
      });
      const at = await page.evaluate(spots);
      // ◀ ▶: near them counts
      await down(1, at.belowL); await expect('a thumb just below ◀', 'left');
      if (!await page.evaluate(() => $('tLeft').classList.contains('on'))) bad.push('◀ does not light up while held');
      await slide(1, at.pastR); await expect('slid just past ▶', 'right'); await up(1);
      await down(1, at.gap); await expect('a thumb between them, nearer ◀', 'left'); await up(1);
      await down(1, at.mid); await expect('a thumb on the 3D view, with the buttons', 'nothing'); await up(1);
      await down(1, at.L); await up(1); await down(2, at.D); await expect('DRIFT pressed just after ◀ was let go', 'drift'); await up(2);
      // the screen's sides
      const st = await steerAs('sides');
      if (st.missing) { bad.push('the options have no Touch steering choice'); return { ok: false, info: bad.join('; ') }; }
      if (st.saved !== 'sides') bad.push(`choosing Screen sides saved ${st.saved}`);
      if (st.arrows) bad.push(`with the screen's sides, ${st.arrows} of the pad, ◀ and ▶ still show`);
      await down(1, at.left); await expect('a thumb on the left half', 'left');
      await down(2, at.right); await expect('a second on the right half', 'right');
      await up(2); await expect('the second lifted', 'left');
      await slide(1, at.right); await expect('the first slid across the middle', 'right');
      await slide(1, at.D); await expect('slid onto DRIFT', 'right+drift');
      await up(1); await expect('lifted', 'nothing');
      await down(1, at.right); await up(1); await down(2, at.D); await expect('DRIFT pressed just after the right half was let go', 'right+drift'); await up(2);
      await down(1, at.left); await down(2, at.D); await expect('the left half, then DRIFT', 'left+drift');
      await up(1); await expect('the left half let go while DRIFT is held', 'left+drift');
      await up(2); await expect('DRIFT let go', 'nothing');
      await down(1, at.right); await down(2, at.I); await up(2); await expect('ITEM pressed while steering', 'right'); await up(1);
      const used = await page.evaluate(() => __used.join(', ')); if (used !== 'item') bad.push(`ITEM used: ${used || 'nothing'}`);
      const r = await page.evaluate(() => { touchHeld.set(-1, 'drift'); steerHeld.set(-2, 'right'); syncTouch(); readInput();
        const out = `${input.steer} ${input.drift}`; touchHeld.delete(-1); steerHeld.delete(-2); syncTouch(); return out; });
      if (r !== '-1 true') bad.push(`the game reads the right half and DRIFT as steer and drift ${r}, not -1 true`);
      const back = await steerAs('buttons'); if (back.saved !== 'buttons' || back.arrows !== 3) bad.push(`back on the buttons, ${back.arrows} of the pad, ◀ and ▶ show`);
      // the sides swapped: ◀ ▶ on the right, DRIFT on the left
      const sw = await swapAs(true);
      if (sw.missing) { bad.push('the options have no Swap sides choice'); return { ok: false, info: bad.join('; ') }; }
      if (sw.saved !== true) bad.push(`choosing Swap sides saved ${sw.saved}`);
      const at2 = await page.evaluate(spots);
      if (!(at2.L.x > at.mid.x && at2.D.x < at.mid.x)) bad.push('with the sides swapped, ◀ ▶ are not on the right or DRIFT not on the left');
      await down(1, at2.belowR); await expect('sides swapped, a thumb just below ▶', 'right');
      await slide(1, at2.pastL); await expect('sides swapped, slid just past ◀', 'left'); await up(1);
      await down(1, at2.gap); await expect('sides swapped, a thumb between them, nearer ◀', 'left'); await up(1);
      await down(2, at2.D); await expect('sides swapped, DRIFT', 'drift'); await up(2);
      await steerAs('sides');
      await down(1, at2.left); await expect('sides swapped and the screen\'s sides, a thumb on the left half', 'left');
      await slide(1, at2.D); await expect('sides swapped and the screen\'s sides, the left half slid onto DRIFT', 'left+drift'); await up(1);
      await steerAs('buttons'); await swapAs(false);
    } finally {
      for (const id of Object.keys(fingers)) await up(id);
      await page.evaluate(was => { if (window.__real) ({ playerItem } = __real); if (was) { Object.assign(settings, was); saveSettings(); } touchMode = false; toMenu(); }, was);
      await cdp.detach();
    }
    return { ok: !bad.length, info: bad.length ? bad.join('; ') : 'a thumb below ◀, just past ▶ or between them steers for the one on its side, and the 3D view does not; with Screen sides (saved), ◀ ▶ go, ' +
      'either half steers, the last thumb down deciding and a slide across the middle changing side, DRIFT keeps the turn of the thumb slid onto it or let go just before, and ITEM does not steer; ' +
      'with the sides swapped (saved), the same with ◀ ▶ on the right and DRIFT on the left' };
  })],

  ['With the joystick, the steering, the gas and the brake go as far as it is pushed', () => {
    // Steering on Joystick: the disc follows the finger within its circle, and its push across and up or down is read as the steering, the gas
    // and the brake, nothing near the middle, all of it from 0.6 of the radius; BRAKE wins over the gas, and without the joystick the touch screen
    // accelerates by itself. In a time trial, alone, the engine kept on its start: part of the gas holds that part of the top speed, let go the
    // engine coasts to a stop, down it brakes and reverses, and all of it gives the top speed, as the keyboard's
    if (typeof stick === 'undefined' || !$('tStick')) return { ok: false, info: 'the game has no joystick' };
    const was = settings.steer, bad = [];
    const want = (what, got, exp) => { if (got !== exp) bad.push(`${what}: ${got}, not ${exp}`); };
    try {
      settings.steer = 'stick'; touchMode = true; mode = 'trial'; selChar = 0; selTrack = 0; launchRace(); update(1 / 30);   // the race display, its joystick shown
      const s = $('tStick').getBoundingClientRect(), R = s.width / 2, c = { x: s.left + R, y: s.top + R };
      const disc = (fx, fy) => {   // a finger that far from the middle, in radii (y up): the steering, gas and brake read, and how far the disc went
        stickHeld.set(-1, { x: c.x + fx * R, y: c.y - fy * R }); syncStick(); readInput();
        const m = new DOMMatrix(getComputedStyle($('tKnob')).transform), out = [input.steer, input.gas, input.brake].map(v => +v.toFixed(2)).join(' ');
        stickHeld.delete(-1); syncStick(); return out + ', disc ' + (Math.hypot(m.e, m.f) / R).toFixed(2);
      };
      want('a finger in the middle: steering, gas and brake', disc(0, 0), '0 0 0, disc 0.00');
      want('a finger just off the middle', disc(0.1, -0.1), '0 0 0, disc 0.14');
      want('a finger a third of the radius right', disc(0.36, 0), '-0.5 0 0, disc 0.36');
      want('a finger a third of the radius up', disc(0, 0.36), '0 0.5 0, disc 0.36');
      want('a finger past the circle, up and left', disc(-1.5, 1.5), '1 1 0, disc 0.66');
      want('a finger past the circle, down', disc(0, -2), '0 0 1, disc 0.66');
      if ($('tKnob').style.transform !== '') bad.push('the disc stays off the middle once let go');
      const read = (x, y, brake) => { stick.x = x; stick.y = y; touch.brake = !!brake; readInput(); touch.brake = false; return [input.steer, input.gas, input.brake].map(v => +v.toFixed(2)).join(' '); };
      want('the disc up, BRAKE held: steering, gas and brake', read(0, 0.8, true), '0 0 1');
      settings.steer = 'buttons'; want('◀ ▶, nothing held: steering, gas and brake', read(0, 0), '0 1 0'); settings.steer = 'stick';
      while (countdown > 0) update(1 / 30);
      const i0 = player.idx, top = player.c.speed;
      const drive = (y, sec) => {   // the engine kept on the start, the disc pushed up (or down) that far: its speed then, of the top speed
        stick.x = 0; stick.y = y;
        for (let i = 0; i < sec * 30; i++) { trackPoint(i0, 0, player); player.h = Math.atan2(T.tx[i0], T.tz[i0]); player.stuckT = 0; update(1 / 30); }
        return +(player.speed / top).toFixed(2);
      };
      want('half the gas for 2 s: the speed, of the top speed', drive(0.5, 2), 0.5);
      want('then a quarter', drive(0.25, 2), 0.25);
      want('then let go', drive(0, 1.5), 0);
      want('then down for 1 s', drive(-1, 1), +(-9 / top).toFixed(2));
      want('then all the gas for 5 s', drive(1, 5), 1);
    } finally { stick.x = stick.y = 0; stickHeld.clear(); syncStick(); settings.steer = was; touchMode = false; toMenu(); }
    return { ok: !bad.length, info: bad.length ? bad.join('; ') : 'the disc follows a finger within its circle and is read as steering, gas and brake, nothing near the middle, ' +
      'half of each a third of the radius out, all of each past the circle; BRAKE wins over the gas, and ◀ ▶ accelerate by themselves; half the gas holds half the top speed, ' +
      'a quarter a quarter, let go the engine coasts to a stop, down it brakes and reverses, and all the gas gives the top speed' };
  }],

  ['A thumb on the joystick steers and drives as far as it pushes the disc', inNode(async page => {
    // Steering on Joystick, chosen in the options: a thumb on the disc, or near it on the pad under it, grabs it; the last thumb down decides,
    // DRIFT and BRAKE work beside it, and let go, the disc comes back to the middle and the engine coasts. The 3D view does not steer. With
    // Swap sides, the same on the right
    if (BROWSER !== 'chromium') return { skip: true, info: `only Chromium lets the tools slide a finger; in ${BROWSER_NAME} they can only tap` };
    const cdp = await page.context().newCDPSession(page), bad = [];
    const fingers = {}, send = type => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: Object.entries(fingers).map(([id, p]) => ({ id: +id, x: p.x, y: p.y })) });
    const settle = () => page.evaluate(() => new Promise(r => setTimeout(r, 60)));
    const down = async (id, p) => { fingers[id] = p; await send('touchStart'); await settle(); }, move = (id, p) => { fingers[id] = p; return send('touchMove'); };
    const up = async id => { const p = fingers[id]; delete fingers[id]; await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [{ id: +id, x: p.x, y: p.y }] }); await settle(); };
    const slide = async (id, to) => { const from = fingers[id]; for (let i = 1; i <= 6; i++) await move(id, { x: from.x + (to.x - from.x) * i / 6, y: from.y + (to.y - from.y) * i / 6 }); await settle(); };
    const read = () => page.evaluate(() => { readInput(); return [input.steer, input.gas, input.brake].map(v => Math.round(v * 10) / 10).join(' ') + (input.drift ? ' drift' : ''); });
    const expect = async (when, want) => { const got = await read(); if (got !== want) bad.push(`${when}: steering, gas and brake ${got}, not ${want}`); };
    const choose = (id, v) => page.evaluate(([id, v]) => { document.querySelector(`#${id} .trk[data-i="${v}"]`).click(); update(1 / 30); return JSON.parse(localStorage.getItem('ssr_settings'))[id]; }, [id, v]);
    const spots = () => page.evaluate(() => {   // the joystick's middle and radius, and the buttons beside it
      const s = $('tStick').getBoundingClientRect(), c = id => { const r = $(id).getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; };
      return { x: s.left + s.width / 2, y: s.top + s.height / 2, R: s.width / 2, D: c('tDrift'), B: c('tBrake'), mid: { x: innerWidth / 2, y: innerHeight * 0.4 } };
    });
    if (!await page.evaluate(() => !!$('tStick') && !!document.querySelector('#steer .trk[data-i="stick"]'))) { await cdp.detach(); return { ok: false, info: 'the game has no joystick to choose' }; }
    let was;
    try {
      was = await page.evaluate(() => {   // a race on a touch screen, from the menu
        const was = { steer: settings.steer, swap: settings.swap }; settings.steer = 'buttons'; settings.swap = false;
        toMenu(); touchMode = true; mode = 'single'; selChar = 0; selTrack = 0; launchRace(); for (let i = 0; i < 30; i++) update(1 / 30);
        return was;
      });
      if (await choose('steer', 'stick') !== 'stick') bad.push('choosing Joystick does not save it');
      const j = await spots(), at = (fx, fy) => ({ x: j.x + fx * j.R, y: j.y - fy * j.R });   // in radii from the middle, y up
      if (!(j.R > 20)) return { ok: false, info: 'the joystick does not show in a race' };
      await down(1, at(0, 0)); await expect('a thumb on the disc', '0 0 0');
      if (!await page.evaluate(() => $('tStick').classList.contains('on'))) bad.push('the disc does not light up while held');
      await slide(1, at(0.36, 0)); await expect('slid a third of the radius right', '-0.5 0 0');
      await slide(1, at(0, 0.36)); await expect('slid a third of the radius up', '0 0.5 0');
      await slide(1, at(-1.1, 1.3)); await expect('slid past the circle, up and left', '1 1 0');
      const disc = await page.evaluate(() => { const s = $('tStick').getBoundingClientRect(), k = $('tKnob').getBoundingClientRect();
        return Math.hypot(k.x + k.width / 2 - s.x - s.width / 2, k.y + k.height / 2 - s.y - s.height / 2) / (s.width / 2); });
      if (disc > 0.67) bad.push(`the disc went ${disc.toFixed(2)} of the radius out, past its circle`);
      await down(2, j.D); await expect('a second thumb on DRIFT', '1 1 0 drift');
      await down(3, j.B); await expect('a third on BRAKE', '1 0 1 drift'); await up(3); await up(2);
      await slide(1, at(0, -1)); await expect('slid down', '0 0 1');
      await up(1); await expect('let go', '0 0 0');
      if (await page.evaluate(() => $('tStick').classList.contains('on') || $('tKnob').style.transform !== '')) bad.push('the disc does not come back to the middle once let go');
      await down(1, at(1.25, 0)); await expect('a thumb right of the circle, on the pad', '-1 0 0'); await up(1);
      await down(1, at(-0.6, 0)); await down(2, at(0.6, 0)); await expect('a thumb left, then another right', '-1 0 0');
      await up(2); await expect('the second let go', '1 0 0'); await up(1);
      await down(1, j.mid); await expect('a thumb on the 3D view', '0 0 0'); await up(1);
      // the sides swapped: on the right
      if (await choose('swap', 'on') !== true) bad.push('choosing Swap sides does not save it');
      const k = await spots();
      if (!(k.x > k.mid.x && k.D.x < k.mid.x)) bad.push('with the sides swapped, the joystick is not on the right or DRIFT not on the left');
      await down(1, { x: k.x - 0.36 * k.R, y: k.y - 0.36 * k.R }); await expect('sides swapped, a thumb up and left on the disc', '0.5 0.5 0'); await up(1);
    } finally {
      for (const id of Object.keys(fingers)) await up(id);
      await page.evaluate(was => { if (was) { Object.assign(settings, was); saveSettings(); } touchMode = false; toMenu(); }, was);
      await cdp.detach();
    }
    return { ok: !bad.length, info: bad.length ? bad.join('; ') : 'chosen in the options (saved), the joystick takes a thumb on its disc, lit while held: a third of the radius right steers half, ' +
      'up gives half the gas, past the circle up and left all of both, the disc staying within its circle, and down brakes; DRIFT and BRAKE work beside it; let go, the disc comes back; ' +
      'a thumb on the pad beside the circle counts, the last thumb down decides, and the 3D view does not steer; with the sides swapped (saved), the same on the right' };
  })],

  ['The touch controls swap the sides and show the buttons where a race has them', inNode(async page => {
    // Options, Touch controls: Steering, the joystick, ◀ ▶ or the screen's sides, and Swap sides, the joystick or ◀ ▶ on the right and the
    // other buttons on the left. Meanwhile the race display shows its touch buttons over the page, as a picture: where a race has them, clear
    // of the page's own choices and buttons, which take the touches. On a phone sideways and upright, small and not, and in a laptop's window
    const size = page.viewportSize(), bad = [];
    const SIZES = [[844, 390, { l: 47, r: 47, b: 21 }, '13'], [568, 290], [390, 797, { b: 34 }, '13 upright'], [320, 568], [1280, 720]];
    try {
      for (const [w, h, e, name] of SIZES) {
        await page.setViewportSize({ width: w, height: h }); await edges(page, e);
        const out = await page.evaluate(() => {
          dispatchEvent(new Event('resize'));
          const out = [], was = { steer: settings.steer, swap: settings.swap }, mid = innerWidth / 2;
          const LAYOUTS = [['stick', false], ['stick', true], ['buttons', false], ['buttons', true], ['sides', false], ['sides', true]];
          const name = (steer, swap) => ({ stick: 'Joystick', sides: 'Screen sides' }[steer] || '◀ ▶') + (swap ? ', sides swapped' : '');
          const boxes = () => Object.fromEntries(['tStick', 'tLeft', 'tRight', 'tWhistle', 'tItem', 'tDrift', 'tBrake'].filter(id => $(id).getClientRects().length).map(id => [id, $(id).getBoundingClientRect()]));
          const cx = r => r.left + r.width / 2, meet = (a, b) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > 0.5 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 0.5;
          const textBox = el => { const r = document.createRange(); r.selectNodeContents(el); return r.getBoundingClientRect(); };   // a line of text: as wide as its words
          if (!$('tctlBtn') || !$('swap')) return ['the options have no Touch controls with Swap sides'];
          if (!document.querySelector('#steer .trk[data-i="stick"]') || !$('tStick')) return ['the touch controls have no Joystick'];
          toMenu(); $('optsBtn').click(); $('tctlBtn').click();
          if ($('tctl').style.display !== 'flex' || !$('game').classList.contains('preview')) out.push('Touch controls, in the options, do not open with the buttons shown');
          const shown = {};
          for (const [steer, swap] of LAYOUTS) {   // chosen as a player does, by clicking
            document.querySelector(`#steer .trk[data-i="${steer}"]`).click(); document.querySelector(`#swap .trk[data-i="${swap ? 'on' : 'off'}"]`).click();
            const b = shown[name(steer, swap)] = boxes(), say = x => out.push(`${name(steer, swap)}: ${x}`);
            if ((steer === 'buttons') !== ('tLeft' in b && 'tRight' in b)) say(steer === 'buttons' ? '◀ ▶ do not show' : '◀ ▶ show');
            if ((steer === 'stick') !== ('tStick' in b)) say(steer === 'stick' ? 'the joystick does not show' : 'the joystick shows');
            if ('tLeft' in b && 'tRight' in b) {
              if (cx(b.tLeft) >= cx(b.tRight)) say('◀ is right of ▶');
              if ((cx(b.tLeft) > mid) !== swap) say(`◀ ▶ are on the ${swap ? 'left' : 'right'}`);
            }
            if ('tStick' in b && (cx(b.tStick) > mid) !== swap) say(`the joystick is on the ${swap ? 'left' : 'right'}`);
            for (const id of ['tWhistle', 'tItem', 'tDrift', 'tBrake']) if (!(id in b)) say(`#${id} does not show`); else if ((cx(b[id]) < mid) !== swap) say(`#${id} is on the ${swap ? 'right' : 'left'}`);
            for (const el of document.querySelectorAll('#tctl h1 .ctext, #tctl .opt > span, #tctl .trk, #tctlNote, #tctlClose')) {   // the page's own, clear of them
              const r = el.id === 'tctlNote' ? textBox(el) : el.getBoundingClientRect();
              for (const [id, q] of Object.entries(b)) if (meet(r, q)) say(`#${id} covers ${el.id ? '#' + el.id : el.tagName === 'SPAN' ? '"' + el.textContent + '"' : el.textContent.trim()}`);
            }
            const hit = document.elementFromPoint(cx(b.tBrake), b.tBrake.top + b.tBrake.height / 2);
            if (hit && hit.closest('#touch')) say('the buttons shown take touches');
          }
          const saved = JSON.parse(localStorage.getItem('ssr_settings'));
          if (saved.steer !== 'sides' || saved.swap !== true) out.push(`the last choice saved ${saved.steer} and ${saved.swap ? 'swapped' : 'not swapped'}`);
          $('tctlClose').click();
          if ($('game').getClientRects().length || $('game').classList.contains('preview')) out.push('the buttons still show once the page is closed');
          if ($('opts').style.display !== 'flex') out.push('closing the touch controls closed the options too');
          $('optsClose').click();
          touchMode = true; mode = 'single'; selChar = 0; selTrack = 0; launchRace(); for (let i = 0; i < 5; i++) update(1 / 30);   // a race: the same places
          for (const [steer, swap] of LAYOUTS) {
            settings.steer = steer; settings.swap = swap; hud(0);
            const b = boxes(), p = shown[name(steer, swap)], say = x => out.push(`${name(steer, swap)}: ${x}`);
            if (Object.keys(b).join() !== Object.keys(p).join()) say(`a race shows ${Object.keys(b).join(', ')}, the page ${Object.keys(p).join(', ')}`);
            else for (const id in b) if (['left', 'top', 'width', 'height'].some(k => Math.abs(b[id][k] - p[id][k]) > 0.5)) say(`#${id} is elsewhere in a race`);
            const hit = document.elementFromPoint(cx(b.tBrake), b.tBrake.top + b.tBrake.height / 2);
            if (!hit || !hit.closest('#tBrake')) say('in a race, BRAKE takes no touch');
          }
          Object.assign(settings, was); saveSettings(); touchMode = false; toMenu();
          return out;
        });
        for (const x of out) bad.push(`${sizeName(w, h, name)}: ${x}`);
      }
    } finally {
      await edges(page, null); await page.setViewportSize(size); await page.evaluate(() => { dispatchEvent(new Event('resize')); toMenu(); });
    }
    return { ok: !bad.length, info: bad.length ? bad.slice(0, 6).join('; ') + (bad.length > 6 ? ` and ${bad.length - 6} more` : '') :
      'from the options, the touch controls show the touch buttons over the page, without taking touches, where a race has them, in all six layouts, on an iPhone 13 sideways and upright, ' +
      'a small phone sideways and upright, and a laptop\'s window: the joystick or ◀ ▶ left of the other buttons, or right with the sides swapped, and neither with the screen\'s sides; ' +
      'the page\'s choices, note and button stay clear of them, the choice is saved, and closing the page takes the buttons away and leaves the options open' };
  })],

  ['A paused race is drawn only a few times a second', () => {
    const real = renderView; let n = 0; renderView = () => { n++; };   // counted, not drawn
    const t0 = performance.now(); let f = 0;
    const frames = k => { n = 0; for (let i = 0; i < k; i++) frame(t0 + 1000 / 60 * ++f); return n; };   // the game's own loop, 60 frames a second
    try {
      mode = 'single'; selChar = 0; selTrack = 0; launchRace(); while (countdown > 0) update(1 / 30);
      const racing = frames(60); setPaused(true);
      const paused = frames(120); dispatchEvent(new Event('resize'));
      const resized = frames(1); setPaused(false);
      const resumed = frames(60);
      const ok = racing === 60 && paused >= 8 && paused <= 12 && resized === 1 && resumed === 60;
      return { ok, info: `racing: drawn ${racing} times in 60 frames · paused: ${paused} times in 2 s · after a resize: ${resized ? 'at once' : 'not at once'} · resumed: ${resumed} times in 60 frames` };
    } finally { renderView = real; toMenu(); }
  }],

  ['The full screen button goes in and out of full screen', async () => {
    const wait = ms => new Promise(r => setTimeout(r, ms));
    const change = () => Promise.race([new Promise(r => document.addEventListener('fullscreenchange', r, { once: true })), wait(3000)]);   // the change is told a frame after it is made
    const home = document.querySelector('#mHome .fullBtn'), pause = document.querySelector('#pause .fullBtn'), says = b => b.textContent.trim(), bad = [], el = document.documentElement;
    if (!home || !pause) return { ok: false, info: 'no full screen button on ' + (home ? 'the pause page' : pause ? 'the home screen' : 'the home screen nor the pause page') };
    try {
      toMenu(); setStep('home');
      if (home.hidden) bad.push('hidden where the browser allows full screen');
      let changed = change(); home.click(); await changed; if (!document.fullscreenElement) bad.push('a click did not go full screen');
      if (says(home) !== '⛶ EXIT FULL SCREEN') bad.push(`in full screen it reads "${says(home)}"`);
      mode = 'single'; selChar = 0; selTrack = 0; launchRace(); while (countdown > 0) update(1 / 30);
      changed = change(); document.exitFullscreen(); await changed;
      if (!paused) bad.push('leaving full screen during a race did not pause it');
      if (says(pause) !== '⛶ FULL SCREEN') bad.push(`out of full screen the pause page's button reads "${says(pause)}"`);
      el.requestFullscreen = () => Promise.reject(new TypeError('no click, tap or key'));   // as after a controller's button
      pause.click(); await wait(50); const refused = says(pause);
      if (refused !== '⛶ CLICK FOR FULL SCREEN') bad.push(`refused, it reads "${refused}"`);
      await wait(3100); if (says(pause) !== '⛶ FULL SCREEN') bad.push(`3 s after a refusal it reads "${says(pause)}"`);
      delete el.requestFullscreen;
      for (const k of ['fullscreenEnabled', 'webkitFullscreenEnabled']) Object.defineProperty(document, k, { value: false, configurable: true });   // as on an iPhone
      syncFull();
      if (!home.hidden || !pause.hidden) bad.push('shown where the browser does not allow full screen');
    } finally {
      delete el.requestFullscreen; delete document.fullscreenEnabled; delete document.webkitFullscreenEnabled; syncFull();
      if (document.fullscreenElement) { const changed = change(); document.exitFullscreen(); await changed; }
      toMenu();
    }
    return { ok: !bad.length, info: bad.length ? bad.join('; ') : 'a click goes full screen and the button then reads EXIT FULL SCREEN; leaving it during a race pauses the race; refused, as after a controller\'s button, the button says to click for 3 s; hidden where the browser does not allow it' };
  }],

  ['The hidden mode opens, is lost and is won', () => {
    const fails = [], mode0 = 'trial'; toMenu(); mode = mode0; setStep('home');
    const h1 = document.querySelector('#mHome h1'); for (let i = 0; i < 6; i++) h1.click();
    if (openOverlay()) fails.push('six knocks open it'); h1.click();
    if (openOverlay() !== 'ask') fails.push('seven knocks do not open it'); answerAsk(false);
    for (const l of 'lantern') dispatchEvent(new KeyboardEvent('keydown', { key: l, code: 'Key' + l.toUpperCase() }));
    for (const k in keys) keys[k] = false;
    if (openOverlay() !== 'ask') fails.push('the typed word does not open it'); else answerAsk(true);
    if (state !== 'race' || T.def !== HOLLOW.track || karts.length !== 1) fails.push('the race does not start');
    const run = s => { for (let n = 0; $('results').style.display !== 'flex' && n < 30 * s; n++) update(1 / 30); return $('results').style.display === 'flex'; };
    const stood = run(40), caught = stood && hollow.caught && !hollowBest(); if (!caught) fails.push('standing still is not caught');
    nextAction(); player.ai = true; const out = run(400) && !hollow.caught && hollowBest() > 0, t = player.finishTime; if (!out) fails.push('a clean run does not get away');
    if (hofGet(0, 'trial').race.some(e => e.t === t)) fails.push('its time went to the Hall of Fame');
    toMenu(); if (mode !== mode0 || menuStep !== 'home' || hollow) fails.push('the menu does not get its mode back');
    if (document.querySelectorAll('#modes .mbtn').length !== MODES.length || document.querySelectorAll('#tracks .trk').length !== TRACKS.length) fails.push('the menu shows it');
    localStorage.removeItem(HOLLOW_KEY); localStorage.removeItem(TIMOTHY_KEY);
    const ti = CHARS.indexOf(TIMOTHY_ENGINE); if (ti >= 0) CHARS.splice(ti, 1);
    if (selChar >= CHARS.length) selChar = 0;
    mode = 'single'; buildMenu(); toMenu();
    return { ok: !fails.length, info: fails.length ? fails.join('; ') : `found by seven knocks or by its word, caught when standing still, out in ${t.toFixed(0)} s on a clean run` };
  }],

  ['The hidden track Shed 17 unlocks, races and hides again', () => {
    const fails = [], n0 = TRACKS.length;
    toMenu(); mode = 'single'; setStep('home');
    if (shed17Unlocked() || document.querySelectorAll('#tracks .trk').length !== n0) fails.push('shown before unlocking');
    const typeShed17 = () => {
      for (const [key, code] of [['s', 'KeyS'], ['h', 'KeyH'], ['e', 'KeyE'], ['d', 'KeyD'], ['&', 'Digit1'], ['è', 'Digit7']]) {
        dispatchEvent(new KeyboardEvent('keydown', { key, code })); dispatchEvent(new KeyboardEvent('keyup', { key, code }));
      }
      for (const k in keys) keys[k] = false;
    };
    typeShed17();
    if (openOverlay() !== 'ask') fails.push('typing shed17 did not open the prompt'); else answerAsk(true);
    if (!shed17Unlocked() || TRACKS.length !== n0 + 1) fails.push('not added to TRACKS');
    if (localStorage.getItem(SHED17_KEY) !== '1') fails.push('unlock not saved');
    if (document.querySelectorAll('#tracks .trk').length !== n0 + 1 || document.querySelectorAll('#seasonList .sitem').length !== n0 + 1) fails.push('menu did not update');
    if (HOLLOW.ti !== TRACKS.length || trackDef(HOLLOW.ti) !== HOLLOW.track) fails.push('HOLLOW.ti collided with Shed 17');
    const ti = TRACKS.indexOf(SHED17.track);
    for (const style of ['real', 'toon']) { setGfx(style); buildWorld(ti); if (T.def !== SHED17.track || !(T.N > 100)) fails.push(`build failed (${style})`); }
    setGfx('real');
    mode = 'single'; selChar = 0; selTrack = ti; $('results').style.display = 'none'; launchRace(); player.ai = true;
    for (let n = 0; karts.some(k => !k.finished) && n < 30 * 400; n++) update(1 / 30);
    for (let n = 0; finishDelay > 0 && n < 30 * 5; n++) update(1 / 30);
    if ($('results').style.display !== 'flex' || karts.some(k => !k.finished)) fails.push(`single race did not finish (${karts.filter(k => !k.finished).map(k => k.c.name + '@' + k.lap).join(', ')})`);
    const raceT = player.finishTime;
    if (!hofGet(ti, 'races').race.length) fails.push('no Hall of Fame race entry');
    mode = 'trial'; $('results').style.display = 'none'; launchRace(); player.ai = true;
    for (let n = 0; $('results').style.display !== 'flex' && n < 30 * 400; n++) update(1 / 30);
    const gKey = ghostKey(ti);
    if (!loadGhost(ti)) fails.push('no Time Trial ghost saved');
    toMenu(); setStep('track'); typeShed17();
    if (openOverlay() !== 'ask') fails.push('typing shed17 again did not ask to hide'); else answerAsk(true);
    if (shed17Unlocked() || TRACKS.length !== n0 || document.querySelectorAll('#tracks .trk').length !== n0) fails.push('not hidden again');
    for (const k of [HOF_KEY, gKey, SHED17_KEY]) localStorage.removeItem(k);
    hofData = null; recCache.ti = -1; mode = 'single'; selTrack = 0; toMenu();
    return { ok: !fails.length, info: fails.length ? fails.join('; ') : `unlocked via "shed17" (AZERTY digits included), built in real & toon, raced in ${raceT.toFixed(0)} s, Time Trial ghost saved, and sealed back cleanly` };
  }],

  ['The hidden track Coldy Fell unlocks, races and hides again', () => {
    const fails = [], n0 = TRACKS.length, c0 = CHARS.length;
    toMenu(); mode = 'single'; setStep('home');
    if (coldyUnlocked() || document.querySelectorAll('#tracks .trk').length !== n0) fails.push('shown before unlocking');
    const typeWord = word => {
      for (const l of word) {
        const code = 'Key' + l.toUpperCase();
        dispatchEvent(new KeyboardEvent('keydown', { key: l, code })); dispatchEvent(new KeyboardEvent('keyup', { key: l, code }));
      }
      for (const k in keys) keys[k] = false;
    };
    typeWord('coldyfell');
    if (openOverlay() !== 'ask') fails.push('typing coldyfell did not open the prompt'); else answerAsk(true);
    if (!coldyUnlocked() || TRACKS.length !== n0 + 1) fails.push('not added to TRACKS');
    if (CHARS.length !== c0 + COLDY_ENGINES.length) fails.push('engines not added to CHARS');
    if (localStorage.getItem(COLDY_KEY) !== '1') fails.push('unlock not saved');
    if (document.querySelectorAll('#tracks .trk').length !== n0 + 1 || document.querySelectorAll('#seasonList .sitem').length !== n0 + 1) fails.push('menu did not update');
    if (HOLLOW.ti !== TRACKS.length || trackDef(HOLLOW.ti) !== HOLLOW.track) fails.push('HOLLOW.ti collided with Coldy Fell');
    const ti = TRACKS.indexOf(COLDY.track);
    for (const style of ['real', 'toon']) { setGfx(style); buildWorld(ti); if (T.def !== COLDY.track || !(T.N > 100)) fails.push(`build failed (${style})`); }
    setGfx('real');
    mode = 'single'; selChar = CHARS.indexOf(COLDY_ENGINES[0]); selTrack = ti; $('results').style.display = 'none'; launchRace(); player.ai = true;
    for (let n = 0; karts.some(k => !k.finished) && n < 30 * 400; n++) update(1 / 30);
    for (let n = 0; finishDelay > 0 && n < 30 * 5; n++) update(1 / 30);
    if ($('results').style.display !== 'flex' || karts.some(k => !k.finished)) fails.push(`single race did not finish (${karts.filter(k => !k.finished).map(k => k.c.name + '@' + k.lap).join(', ')})`);
    const raceT = player.finishTime;
    if (!hofGet(ti, 'races').race.length) fails.push('no Hall of Fame race entry');
    mode = 'trial'; $('results').style.display = 'none'; launchRace(); player.ai = true;
    for (let n = 0; $('results').style.display !== 'flex' && n < 30 * 400; n++) update(1 / 30);
    const gKey = ghostKey(ti);
    if (!loadGhost(ti)) fails.push('no Time Trial ghost saved');
    toMenu(); setStep('track'); typeWord('robert');
    if (openOverlay() !== 'ask') fails.push('typing robert did not ask to hide'); else answerAsk(true);
    if (coldyUnlocked() || TRACKS.length !== n0 || CHARS.length !== c0 || document.querySelectorAll('#tracks .trk').length !== n0) fails.push('not hidden again');
    for (const k of [HOF_KEY, gKey, COLDY_KEY]) localStorage.removeItem(k);
    hofData = null; recCache.ti = -1; mode = 'single'; selChar = 0; selTrack = 0; toMenu();
    return { ok: !fails.length, info: fails.length ? fails.join('; ') : `unlocked via "coldyfell" & toggled via "robert", built in real & toon, raced with ONE in ${raceT.toFixed(0)} s, Time Trial ghost saved, and sealed back cleanly` };
  }],

  ['Races can be configured with custom laps, rivals and items', () => {
    const fails = [], s0 = { laps: settings.laps, rivals: settings.rivals, items: settings.items };
    const hof = hofData;
    try {
      clearSeason('cup'); localStorage.removeItem(TROPHY_KEY);
      for (const k of [HOF_KEY, ghostKey(0)]) localStorage.removeItem(k); hofData = null;
      toMenu(); mode = 'single'; selTrack = 0; selChar = 0; settings.laps = 3; settings.rivals = 7; settings.items = true; setStep('track');
      const inc = id => $(id).querySelector('.inc').click(), dec = id => $(id).querySelector('.dec').click();
      // 1-lap, max-rival, no-item Single Race
      dec('lapsOpt'); dec('lapsOpt'); for (let i = 0; i < CHARS.length; i++) inc('rivalsOpt');
      document.querySelector('#itemsPick .trk[data-i="off"]').click();
      if (settings.laps !== 1 || settings.rivals !== CHARS.length - 1 || settings.items !== false) fails.push(`UI state: laps=${settings.laps} rivals=${settings.rivals} items=${settings.items}`);
      launchRace(); player.ai = true;
      if (karts.length !== CHARS.length || raceLaps !== 1 || raceItems !== false || boxes.length !== 0 || $('item').style.display !== 'none') fails.push(`${CHARS.length}-kart race setup wrong (karts=${karts.length}, laps=${raceLaps}, boxes=${boxes.length})`);
      for (let n = 0; karts.some(k => !k.finished) && n < 30 * 240; n++) update(1 / 30);
      for (let n = 0; finishDelay > 0 && n < 30 * 5; n++) update(1 / 30);
      if (karts.some(k => !k.finished) || $('results').style.display !== 'flex') fails.push(`1-lap ${CHARS.length}-kart race did not finish`);
      if (hofGet(0, 'races').race.length !== 0) fails.push('1-lap race total polluted Hall of Fame');
      if (hofGet(0, 'races').lap.length !== 1) fails.push('1-lap race best lap missing from Hall of Fame');
      if (!$('results').classList.contains('many')) fails.push('compact results class missing for >8 karts');
      // 2-lap solo Single Race
      toMenu(); settings.laps = 2; settings.rivals = 0; settings.items = true; refreshMenu();
      launchRace(); player.ai = true;
      if (karts.length !== 1 || raceLaps !== 2 || $('pos').style.display !== 'none') fails.push('solo Single Race setup wrong');
      for (let n = 0; $('results').style.display !== 'flex' && n < 30 * 240; n++) update(1 / 30);
      if (!player.finished || player.maxLap < 3) fails.push(`2-lap solo Single Race did not finish on lap 2 (finished=${player.finished}, maxLap=${player.maxLap}, lap=${player.lap})`);
      // Cup with 1 lap and 10 rivals: saved and restored, valid points (no NaN)
      toMenu(); mode = 'cup'; selCup = 0; settings.laps = 1; settings.rivals = 10; settings.items = true; newSeason();
      const sv = loadSeason('cup');
      if (!sv || sv.laps !== 1 || sv.roster.length !== 11 || sv.items !== true) fails.push('cup save did not keep custom settings');
      season = null; continueSeason('cup'); player.ai = true;
      if (raceLaps !== 1 || karts.length !== 11) fails.push('continued cup lost custom settings');
      for (let n = 0; $('results').style.display !== 'flex' && n < 30 * 240; n++) update(1 / 30);
      if (!Object.values(season.pts).every(p => Number.isInteger(p) && p >= 0)) fails.push('invalid cup points for 11 racers');
      // Cup with 2 rivals: no trophy awarded
      mode = 'cup'; selCup = 0; settings.laps = 1; settings.rivals = 2; newSeason(); season.round = season.tracks.length - 1; season.pts[selChar] = 100;
      $('results').style.display = 'none'; launchRace(); player.ai = true;
      for (let n = 0; $('results').style.display !== 'flex' && n < 30 * 240; n++) update(1 / 30);
      if (cupBest(0, diff) !== 0) fails.push('cup with only 2 rivals awarded a trophy');
      // Time Trial stays 3 laps, solo, no items
      mode = 'trial'; settings.laps = 5; settings.rivals = 10; settings.items = true; launchRace();
      if (raceLaps !== LAPS || karts.length !== 1 || raceItems !== false) fails.push('Time Trial did not stay 3-lap solo');
    } finally {
      Object.assign(settings, s0); saveSettings(); clearSeason('cup'); localStorage.removeItem(TROPHY_KEY);
      localStorage.removeItem(HOF_KEY); hofData = hof; recCache.ti = -1; season = null; mode = 'single'; selTrack = 0; toMenu();
    }
    return { ok: !fails.length, info: fails.length ? fails.join('; ') : `1-lap ${CHARS.length}-kart no-item race, 2-lap solo race, 11-kart cup save & scoring, 2-rival cup trophy guard, and Time Trial isolation all work` };
  }],

  ['Every whistle sounds', async () => {
    if (musicTimer) { clearInterval(musicTimer); musicTimer = 0; }
    amb.stop(); engineSoundStop();
    if (menuRec.src) { try { menuRec.src.stop(); } catch (e) {} menuRec.src = null; menuRec.g = null; }
    if (AC && AC.close) { try { await AC.close(); } catch (e) {} }
    const quiet = [], all = [...CHARS];
    for (const e of [TIMOTHY_ENGINE, ...SHED17_ENGINES, ...COLDY_ENGINES]) if (!all.includes(e)) all.push(e);
    for (const c of all) {
      const v = VOICE[c.name]; if (!v) { quiet.push(c.name + ' (no voice)'); continue; }
      const pat = v.pat || [[0, 0.55]], end = pat[pat.length - 1][0] + pat[pat.length - 1][1];
      const ctx = new OfflineAudioContext(2, Math.round(44100 * (end + 0.6)), 44100);
      AC = ctx; audioClock = 0; setupMixer(); engineWhistle(c);
      const buf = await ctx.startRendering(); let peak = 0;
      for (let ch = 0; ch < 2; ch++) for (const x of buf.getChannelData(ch)) peak = Math.max(peak, Math.abs(x));
      if (!(peak > 0.01)) quiet.push(`${c.name} (peak ${peak.toFixed(4)})`);
    }
    audioClock = null; AC = null;
    return { ok: !quiet.length, info: quiet.length ? 'silent: ' + quiet.join(', ') : `${all.length} whistles` };
  }],
];

run(async () => {
  const t0 = Date.now();
  let game;
  try { game = await openGame({ width: 640, height: 360, settings: { quality: 'low' } }); }
  catch (e) { console.log('FAIL  The game loads  (' + String(e.message || e).split('\n')[0] + ')'); process.exit(1); }
  const { browser, page, errors } = game;
  if (BROWSER !== 'chromium') console.log(`In ${BROWSER_NAME} ${browser.version()}\n`);
  const words = process.argv.slice(2).map(w => w.toLowerCase());
  const chosen = CHECKS.filter(([name], i) => i === 0 || !words.length || words.some(w => name.toLowerCase().includes(w)));
  let failed = 0, skipped = 0;
  for (const [name, fn] of chosen) {
    const t = Date.now(); let ok = false, skip = false, info = '';   // skip: the check cannot run in this browser
    try { ({ ok, skip, info } = fn.inNode ? await fn(page) : await page.evaluate(fn)); } catch (e) { info = String(e.message || e).split('\n')[0]; }
    const errs = errors.splice(0);
    if (errs.length) { ok = skip = false; info += (info ? ' · ' : '') + 'page errors: ' + errs.slice(0, 3).join(' / '); }
    if (skip) skipped++; else if (!ok) failed++;
    console.log(`${skip ? 'SKIP' : ok ? 'PASS' : 'FAIL'}  ${name}  (${info})  ${((Date.now() - t) / 1000).toFixed(1)} s`);
  }
  await browser.close();
  const ran = chosen.length - skipped;
  console.log(`\n${failed ? `${failed} of ${ran} checks failed` : `All ${ran} checks passed`}${skipped ? `, ${skipped} skipped,` : ''} in ${((Date.now() - t0) / 1000).toFixed(0)} s`);
  process.exit(failed ? 1 : 0);
});
