// The game's icons for a phone's or a tablet's home screen and the browser's tab, the home screen's title on a sky, and the picture a
// link to the game shows where it is shared (a message, a chat, a social network): the start grid seen from the front, under that title.
//   npm run icons -- [--out dir] [--write] [--sky css-background]
// Saves icon-180.png (an iPhone's or an iPad's home screen), icon-192.png and icon-512.png (the manifest: Android, computers, the tab),
// icon-maskable-512.png (Android, which cuts it to its own shape) and share.jpg (the link's picture, named in index.html) in out/icons,
// or with --write in icons/, the game's own. The title's font is Palatino Linotype, or Palatino on an iPhone: where the computer has
// neither, the pictures show another serif.
const path = require('path');
const { openGame, parseArgs, run, OUT } = require('./lib');

const SKY = 'linear-gradient(#0d2f78, #2a6fc9 62%, #6fb4ee)';
const ICONS = [   // file, size, the title's width as a share of it: a maskable icon keeps the title within its middle circle
  ['icon-180.png', 180, 0.86], ['icon-192.png', 192, 0.86], ['icon-512.png', 512, 0.86], ['icon-maskable-512.png', 512, 0.66],
];
// the link's picture: the size the sites that show one ask for; as a JPEG it weighs about 150 KB, where WhatsApp shows none past 600 KB
// (past 300 KB, by some accounts). The title takes 22% of its width
const SHARE = ['share.jpg', 1200, 630, 0.22];
const SEED = 7;   // Math.random's numbers for it, the same at every run: the same scenery, and the same rivals on the grid

run(async () => {
  const { opts } = parseArgs({ values: ['out', 'sky'], flags: ['write'] });
  const out = path.resolve(opts.write ? path.join(__dirname, '..', 'icons') : opts.out || path.join(OUT, 'icons'));
  // a computer's window and graphics: the home screen's large title, and the 3D view at its best
  const { browser, page, errors } = await openGame({ width: 1280, height: 720, settings: { quality: 'high', fx: true }, seed: SEED });
  await page.evaluate(() => { toMenu(); setStep('home'); });
  for (const [file, size, share] of ICONS) {
    await page.evaluate(([size, share, sky]) => {
      let st = document.getElementById('iconStyle');
      if (!st) { st = document.createElement('style'); st.id = 'iconStyle'; document.head.appendChild(st); }
      const h = document.querySelector('#mHome h1');
      st.textContent = `body > :not(#menu), #mHome > :not(h1) { visibility: hidden !important }
        #menu { inset: 0 auto auto 0; width: ${size}px; height: ${size}px; overflow: hidden; background: ${sky} }
        #mHome h1 { position: fixed; left: ${size / 2}px; top: ${size / 2}px; margin: 0;
          transform: translate(-50%, -50%) scale(${(size * share / h.offsetWidth).toFixed(4)}) }`;
    }, [size, share, opts.sky || SKY]);
    await page.screenshot({ path: path.join(out, file), clip: { x: 0, y: 0, width: size, height: size } });
    console.log(`${file}: ${size}x${size}`);
  }
  // the link's picture: the first track's start grid seen from the front, half a second into the countdown, the title above it
  const [file, width, height, share] = SHARE;
  // the game takes the new size at its resize event, which clears its 3D view: the picture is drawn after it
  await page.setViewportSize({ width, height });
  await page.waitForFunction(([w, h]) => { const s = renderer.getSize(new THREE.Vector2()); return s.x === w && s.y === h; }, [width, height], { polling: 100 });
  await page.evaluate(([seed, share]) => {
    window.initAudio = () => {};   // silent: an icon needs no sound, and the sound's noise takes random numbers by the sample rate
    seedRandom(seed);   // again: the menu took some, as many as it drew frames before the tools stopped them
    mode = 'single'; selChar = 0; selTrack = 0; launchRace();
    for (let i = 0; i < 30; i++) update(1 / 60);
    const fx = Math.sin(player.h), fz = Math.cos(player.h), ahead = k => k.x * fx + k.z * fz;
    const [a, b] = karts.slice().sort((p, q) => ahead(q) - ahead(p)), mx = (a.x + b.x) / 2, mz = (a.z + b.z) / 2;   // the front row
    camera.fov = 36; camera.updateProjectionMatrix();
    camera.position.set(mx + fx * 12, 2.5, mz + fz * 12); camera.lookAt(mx - fx * 4, 1.6, mz - fz * 4); renderView();
    $('game').style.display = 'none'; $('menu').style.display = 'flex';   // the race's display out, the home screen's title in
    const h = document.querySelector('#mHome h1');
    document.getElementById('iconStyle').textContent = `#mHome > :not(h1) { visibility: hidden !important }
      #menu { background: none !important } #mHome { display: flex !important }
      #mHome h1 { position: fixed; left: 50%; top: 14px; margin: 0; transform-origin: 50% 0;
        transform: translateX(-50%) scale(${(innerWidth * share / h.offsetWidth).toFixed(4)}) }`;
    syncClouds();
  }, [SEED, share]);
  // Chromium takes half a minute over its first picture of a 3D view
  await page.screenshot({ path: path.join(out, file), type: 'jpeg', quality: 85, timeout: 180000 });
  console.log(`${file}: ${width}x${height}`);
  await browser.close();
  console.log(`Pictures in ${out}` + (errors.length ? `\nPage errors:\n${errors.join('\n')}` : ''));
  if (errors.length) process.exit(1);
});
