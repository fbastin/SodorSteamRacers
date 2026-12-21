// The game's icons for a phone's or a tablet's home screen and the browser's tab: the home screen's title on a sky.
//   npm run icons -- [--out dir] [--write] [--sky css-background]
// Saves icon-180.png (an iPhone's or an iPad's home screen), icon-192.png and icon-512.png (the manifest: Android, computers, the tab)
// and icon-maskable-512.png (Android, which cuts it to its own shape) in out/icons, or with --write in icons/, the game's own.
// The title's font is Palatino Linotype, or Palatino on an iPhone: where the computer has neither, the icons show another serif.
const path = require('path');
const { openGame, parseArgs, run, OUT } = require('./lib');

const SKY = 'linear-gradient(#0d2f78, #2a6fc9 62%, #6fb4ee)';
const ICONS = [   // file, size, the title's width as a share of it: a maskable icon keeps the title within its middle circle
  ['icon-180.png', 180, 0.86], ['icon-192.png', 192, 0.86], ['icon-512.png', 512, 0.86], ['icon-maskable-512.png', 512, 0.66],
];

run(async () => {
  const { opts } = parseArgs({ values: ['out', 'sky'], flags: ['write'] });
  const out = path.resolve(opts.write ? path.join(__dirname, '..', 'icons') : opts.out || path.join(OUT, 'icons'));
  const { browser, page, errors } = await openGame({ width: 1280, height: 720 });   // a computer's window: the home screen's large title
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
  await browser.close();
  console.log(`Icons in ${out}` + (errors.length ? `\nPage errors:\n${errors.join('\n')}` : ''));
  if (errors.length) process.exit(1);
});
