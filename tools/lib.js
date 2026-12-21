// Shared by the tools: opens the game in a headless Chromium, with WebGL drawn in software (SwiftShader),
// so everything runs without a graphics card, here or on GitHub. GAME_BROWSER opens it in Firefox or WebKit instead.
const fs = require('fs'), path = require('path'), { pathToFileURL } = require('url');
const playwright = require('playwright');

// GAME_FILE points the tools at another copy of the game's page (it needs js/, css/ and vendor/ beside it), for instance one broken on purpose
const GAME = pathToFileURL(path.resolve(process.env.GAME_FILE || path.join(__dirname, '..', 'index.html'))).href;
const OUT = path.resolve(__dirname, 'out');

// GAME_BROWSER: chromium (the default), firefox, or webkit, Safari's engine, the one that honours a shader's precision as Safari on
// an iPhone does. GitHub runs the check in all three. Not BROWSER, which other programs read to open links.
const BROWSER = (process.env.GAME_BROWSER || 'chromium').trim().toLowerCase();
const BROWSER_NAME = { chromium: 'Chromium', firefox: 'Firefox', webkit: 'WebKit' }[BROWSER];
const LAUNCH = {   // each lets the sound start without a click, as the tools need
  chromium: { executablePath: process.env.BROWSER_PATH || undefined,   // BROWSER_PATH: another Chromium
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] },
  firefox: { firefoxUserPrefs: { 'media.autoplay.default': 0, 'media.autoplay.blocking_policy': 0, 'webgl.force-enabled': true } },   // WebGL on a software driver too
  webkit: {},
};
const NO_WEBGL = { chromium: { executablePath: process.env.BROWSER_PATH || undefined, args: ['--disable-3d-apis'] }, firefox: { firefoxUserPrefs: { 'webgl.disabled': true } } };

// Starts the chosen browser. With webgl: false it starts it with WebGL turned off, or gives null where that cannot be done (WebKit).
async function launchBrowser({ webgl = true } = {}) {
  if (!BROWSER_NAME) throw new Error(`GAME_BROWSER is "${process.env.GAME_BROWSER}": it can be chromium, firefox or webkit`);
  if (!webgl && !NO_WEBGL[BROWSER]) return null;
  return playwright[BROWSER].launch(webgl ? LAUNCH[BROWSER] : NO_WEBGL[BROWSER]);
}

// settings: what the game finds in its saved options (localStorage); gfx: 'real' or 'toon'; seed (1 or more): Math.random then gives
// the same numbers at every run, from the page's first script on (the same noise, scenery and rivals), and seedRandom(n) starts them again
async function openGame({ width = 1280, height = 720, settings = { quality: 'low' }, gfx = 'real', seed } = {}) {
  const browser = await launchBrowser();
  const page = await browser.newPage({ viewport: { width, height } });
  const errors = [];
  page.on('pageerror', e => errors.push(String(e)));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  await page.addInitScript(([s, g]) => { localStorage.setItem('ssr_settings', JSON.stringify(s)); localStorage.setItem('ssr_gfx', g); }, [settings, gfx]);
  if (seed !== undefined) await page.addInitScript(n => {   // Park and Miller's generator
    window.seedRandom = n => { let x = n % 2147483647; Math.random = () => (x = x * 16807 % 2147483647) / 2147483647; };
    seedRandom(n);
  }, seed);
  await page.goto(GAME, { waitUntil: 'commit' });   // the default wait for 'load' does not end in a headless page
  await page.waitForFunction(() => typeof T !== 'undefined' && typeof CHARS !== 'undefined' && typeof PERF !== 'undefined', null, { timeout: 120000 });
  // The tools drive the game themselves: the game loop stops, so it neither draws nor moves anything in between.
  await page.evaluate(() => { window.requestAnimationFrame = () => 0; });
  return { browser, page, errors };
}

// Each tool names its options: values ("--out dir") and flags ("--write"). Anything else starting with -- is a mistake;
// the other arguments are returned in rest.
function parseArgs({ values = [], flags = [] } = {}, argv = process.argv.slice(2)) {
  const opts = {}, rest = [];
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (!a.startsWith('--')) { rest.push(a); continue; }
    const k = a.slice(2);
    if (flags.includes(k)) opts[k] = true;
    else if (values.includes(k)) { if (i + 1 >= argv.length) throw new Error(`--${k} needs a value`); opts[k] = argv[++i]; }
    else throw new Error(`Unknown option --${k}. Options: ${[...values.map(v => `--${v} <value>`), ...flags.map(f => `--${f}`)].join(', ') || 'none'}`);
  }
  return { opts, rest };
}

function saveDataURL(file, url) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, Buffer.from(url.split(',')[1], 'base64'));
}

// Engine names as given (any case), or every engine when none is given; fails on a name the game does not know
async function engineNames(page, wanted) {
  const all = await page.evaluate(() => CHARS.map(c => c.name));
  if (!wanted.length) return all;
  return wanted.map(w => { const n = all.find(a => a.toLowerCase() === w.toLowerCase()); if (!n) throw new Error(`No engine called "${w}". Engines: ${all.join(', ')}`); return n; });
}

function run(main) { main().catch(e => { console.error(e.message || e); process.exit(1); }); }

module.exports = { openGame, launchBrowser, parseArgs, saveDataURL, engineNames, run, GAME, OUT, BROWSER, BROWSER_NAME };
