// Before/after pictures of the effects (ambient occlusion, glow, grading): the same moment drawn without and with them,
// plus the ambient occlusion alone.
//   npm run effects -- [--quality high] [--out dir] [scene ...]
// A scene is id:Track:style:Engine for a race view, or id:Track:style:Engine:menu for the menu's close-up of the engine.
// Pictures go to out/effects/<id>-before.jpg, -after.jpg and -ao.jpg
const path = require('path');
const { openGame, parseArgs, saveDataURL, run, OUT } = require('./lib');

const SCENES = ['menu:Sodor Meadows:real:Rebecca:menu', 'meadows:Sodor Meadows:real:Thomas', 'harbour:Harbour Lights:real:Rebecca', 'moonlight:Moonlight Yard:real:Lady',
  'autumn:Autumn Woods:real:James', 'summit:Starlight Summit:real:Gordon', 'menutoon:Seaside Line:toon:Lady:menu', 'toon:Blossom Valley:toon:Percy'];

run(async () => {
  const { opts, rest } = parseArgs({ values: ['quality', 'out'] }), out = path.resolve(opts.out || path.join(OUT, 'effects'));
  const { browser, page, errors } = await openGame({ settings: { quality: opts.quality || 'high' } });
  await page.evaluate(() => { if (typeof addTimothy === 'function') addTimothy(false); if (typeof addShed17 === 'function') addShed17(false); if (typeof addColdyFell === 'function') addColdyFell(false); });
  for (const sc of rest.length ? rest : SCENES) {
    const [id, track, style, engine, menu] = sc.split(':'), t0 = Date.now();
    const shots = await page.evaluate(([track, style, engine, menu]) => {
      setGfx(style); applyQuality(); applyTone();
      const ci = CHARS.findIndex(c => c.name === engine), ti = TRACKS.findIndex(t => t.name === track);
      if (ci < 0 || ti < 0) throw new Error(`Unknown engine or track in "${engine}", "${track}"`);
      if (menu) {
        selChar = ci; selTrack = ti; state = 'menu'; buildWorld(ti); previewEngine = null; showPreview();
        const p = previewEngine.position, r = 5.5 + previewEngine.userData.len * 0.65, a = 0.75;
        camera.fov = 50; camera.updateProjectionMatrix(); camera.position.set(p.x + Math.sin(a) * r, 3.2, p.z + Math.cos(a) * r); camera.lookAt(p.x, 0.9, p.z); placeSun(p.x, p.z);
      } else {
        mode = 'single'; selChar = ci; selTrack = ti; launchRace(); player.ai = true;
        for (let n = 0; n < 30 * 9; n++) update(1 / 30);   // past the countdown, with the field spread out
      }
      const shots = {};
      settings.fx = false; renderView(); shots.before = renderer.domElement.toDataURL('image/jpeg', 0.92);
      settings.fx = true; renderView(); shots.after = renderer.domElement.toDataURL('image/jpeg', 0.92);
      const show = fxMat('uniform sampler2D tAO; void main(){ gl_FragColor=vec4(vec3(texture2D(tAO,vUv).r),1.0); }', { tAO: { value: FX.aoA.texture } });
      fxPass(show, null); shots.ao = renderer.domElement.toDataURL('image/jpeg', 0.92); show.dispose();
      return shots;
    }, [track, style, engine, menu]);
    for (const [k, url] of Object.entries(shots)) saveDataURL(path.join(out, `${id}-${k}.jpg`), url);
    console.log(`${id} (${track}, ${style}${menu ? ', menu' : ''}): ${((Date.now() - t0) / 1000).toFixed(0)} s`);
  }
  await browser.close();
  console.log(`Pictures in ${out}` + (errors.length ? `\nPage errors:\n${errors.join('\n')}` : ''));
  if (errors.length) process.exit(1);
});
