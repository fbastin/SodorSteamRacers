// Shared by the tools: opens the game in a headless Chromium, with WebGL drawn in software (SwiftShader),
// so everything runs without a graphics card, here or on GitHub.
const fs = require('fs'), path = require('path'), { pathToFileURL } = require('url');
const { chromium } = require('playwright');

// GAME_FILE points the tools at another copy of the game's page (it needs js/, css/ and vendor/ beside it), for instance one broken on purpose
const GAME = pathToFileURL(path.resolve(process.env.GAME_FILE || path.join(__dirname, '..', 'index.html'))).href;
const OUT = path.resolve(__dirname, 'out');

// settings: what the game finds in its saved options (localStorage); gfx: 'real' or 'toon'
async function openGame({ width = 1280, height = 720, settings = { quality: 'low' }, gfx = 'real' } = {}) {
  const browser = await chromium.launch({
    executablePath: process.env.BROWSER_PATH || undefined,
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'],
  });
  const page = await browser.newPage({ viewport: { width, height } });
  const errors = [];
  page.on('pageerror', e => errors.push(String(e)));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  await page.addInitScript(([s, g]) => { localStorage.setItem('ssr_settings', JSON.stringify(s)); localStorage.setItem('ssr_gfx', g); }, [settings, gfx]);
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

module.exports = { openGame, parseArgs, saveDataURL, engineNames, run, GAME, OUT };
