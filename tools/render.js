// Portraits of engines from several angles, straight from the game's renderer.
//   npm run render -- [--styles real,toon] [--views q,front,side,back,face] [--out dir] [Engine ...]   (face: a close three-quarter view of the face)
// Without engine names, every engine. Pictures go to out/engines/<Engine>-<style>-<view>.png
const path = require('path');
const { openGame, parseArgs, saveDataURL, engineNames, run, OUT } = require('./lib');
const STYLES = ['real', 'toon'], VIEWS = ['q', 'front', 'side', 'back', 'face'];   // VIEWS: the cameras in `at` below

run(async () => {
  const { opts, rest } = parseArgs({ values: ['styles', 'views', 'out'] });
  const styles = String(opts.styles || 'real,toon').split(','), views = String(opts.views || 'q,front,side,back').split(',');
  for (const [what, got, known] of [['style', styles, STYLES], ['view', views, VIEWS]]) {
    const bad = got.filter(v => !known.includes(v));
    if (bad.length) throw new Error(`Unknown ${what} ${bad.join(', ')}. Known: ${known.join(', ')}`);
  }
  const out = path.resolve(opts.out || path.join(OUT, 'engines'));
  const { browser, page, errors } = await openGame({ settings: { quality: 'low' } });
  await page.evaluate(() => { if (typeof addTimothy === 'function') addTimothy(false); if (typeof addShed17 === 'function') addShed17(false); if (typeof addColdyFell === 'function') addColdyFell(false); });
  for (const style of styles) for (const name of await engineNames(page, rest)) {
    const shots = await page.evaluate(([style, name, views]) => {
      setGfx(style);
      const gs = new THREE.Scene(); gs.background = new THREE.Color(C(style === 'real' ? 0x5c8dc8 : 0x73beff)); gs.environment = scene.environment;
      gs.add(new THREE.HemisphereLight(0xffffff, C(0x66686e), 0.72));
      const dl = new THREE.DirectionalLight(C(0xfff4de), style === 'real' ? 1.2 : 1.0); dl.position.set(5, 8, 7); gs.add(dl);
      const bed = mesh(new THREE.PlaneGeometry(30, 16), new THREE.MeshLambertMaterial({ map: style === 'real' ? getBallastTex() : roadTex }), 0, 0.02, 0, gs); bed.rotation.x = -Math.PI / 2;
      const c = CHARS.find(e => e.name === name), m = buildEngine(c); gs.add(m);
      const W = 720, H = 450, cam = new THREE.PerspectiveCamera(34, W / H, 0.2, 80);
      renderer.shadowMap.enabled = false; renderer.setPixelRatio(1); renderer.setSize(W, H, false);
      const d = 2.6 + m.userData.len * 0.88, out = {};
      const fz = m.userData.len / 2, at = { q: [d * 0.68, 1.35 + d * 0.26, d * 0.86, 1.15], front: [0.9, 1.6, 5.2, 1.3], side: [d * 1.25, 1.6, 0, 1.1], back: [-d * 0.6, 2.2 + d * 0.2, -d * 0.8, 1.2], face: [1.5, 1.7, fz + 2.3, 1.45] };
      for (const v of views) { const [x, y, z, ly] = at[v]; cam.position.set(x, y, z); cam.lookAt(0, ly * c.scale, v === 'front' ? 1 : v === 'face' ? fz - 0.3 : 0); renderer.render(gs, cam); out[v] = renderer.domElement.toDataURL('image/png'); }
      gs.remove(m); freeTree(m); freeTree(gs); return out;
    }, [style, name, views]);
    for (const [v, url] of Object.entries(shots)) saveDataURL(path.join(out, `${name}-${style}-${v}.png`), url);
    console.log(`${name} (${style}): ${Object.keys(shots).join(', ')}`);
  }
  await browser.close();
  console.log(`Pictures in ${out}` + (errors.length ? `\nPage errors:\n${errors.join('\n')}` : ''));
  if (errors.length) process.exit(1);
});
