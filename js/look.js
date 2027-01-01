// Sodor Steam Racers · sky dome, sun and stars; shared materials for both graphics styles; tone mapping
'use strict';
/* ---------- sky ---------- */
const skyMat = new THREE.MeshBasicMaterial({side:THREE.BackSide, fog:false, depthWrite:false});
const sky = new THREE.Mesh(new THREE.SphereGeometry(900,24,14), skyMat); scene.add(sky);
const SUN_DIR = new THREE.Vector3(60,55,35).normalize(), SUN_LOW = new THREE.Vector3(40,19,60).normalize(), sunView = SUN_DIR.clone();
const sunSprite = new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex, color:C(0xfff4c8), fog:false, transparent:true, depthWrite:false})); sunSprite.scale.set(170,170,1); scene.add(sunSprite);
const stars = (()=>{ const n=700, p=new Float32Array(n*3); for(let i=0;i<n;i++){ const a=Math.random()*Math.PI*2, e=Math.asin(Math.random()*0.95+0.04); p[i*3]=Math.cos(a)*Math.cos(e)*850; p[i*3+1]=Math.sin(e)*850; p[i*3+2]=Math.sin(a)*Math.cos(e)*850; }
  const g=new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p,3));
  const st=new THREE.Points(g, new THREE.PointsMaterial({color:C(0xffffff), size:2.2, sizeAttenuation:false, fog:false, depthWrite:false})); st.frustumCulled=false; st.visible=false; scene.add(st); return st; })();
let pmrem=null, envRT=null, lastEnvKey=null;
function makeEnv(def){
  const k=def.top+'|'+def.sky+'|'+def.ground+'|'+!!def.night;
  if(envRT && k===lastEnvKey) return;
  try{
    if(!pmrem) pmrem=new THREE.PMREMGenerator(renderer);
    const css=x=>new THREE.Color(x).getStyle(), sc=new THREE.Scene();
    const gCol=new THREE.Color(def.ground).lerp(new THREE.Color(0x555860),0.75);   // keep the lower hemisphere neutral so dark/black paint stays black instead of reflecting green grass
    const tex=canvasTex(4,256,(g,w,h)=>{ const gr=g.createLinearGradient(0,0,0,h); gr.addColorStop(0,css(def.top)); gr.addColorStop(0.46,css(def.sky)); gr.addColorStop(0.5,css(def.sky)); gr.addColorStop(0.54,css(gCol)); gr.addColorStop(1,css(gCol.clone().multiplyScalar(0.55))); g.fillStyle=gr; g.fillRect(0,0,w,h); });
    sc.add(new THREE.Mesh(new THREE.SphereGeometry(50,24,16), new THREE.MeshBasicMaterial({map:tex, side:THREE.BackSide})));
    const sb=new THREE.Mesh(new THREE.SphereGeometry(def.night?2.5:5,12,10), new THREE.MeshBasicMaterial({color:0xffffff})); sb.position.copy(SUN_DIR).multiplyScalar(44); sc.add(sb);
    const rt=pmrem.fromScene(sc,0.03); if(envRT) envRT.dispose(); envRT=rt; lastEnvKey=k; scene.environment=rt.texture; tex.dispose(); freeTree(sc);
  }catch(e){ lastEnvKey=null; scene.environment=null; for(const k in E_R){ const m=E_R[k]; if(m.isMeshStandardMaterial&&m.metalness>0.5) m.metalness=0.5; } }
}
function placeSun(x,z){ sun.position.set(x+SUN_DIR.x*100, SUN_DIR.y*100, z+SUN_DIR.z*100); sun.target.position.set(x,0,z); sun.target.updateMatrixWorld();
  sky.position.copy(camera.position); stars.position.copy(camera.position); sunSprite.position.copy(camera.position).addScaledVector(sunView,760); }

/* ---------- engine models ---------- */
function mesh(geo, mat, x,y,z, parent){ const m=new THREE.Mesh(geo,mat); m.position.set(x,y,z); parent.add(m); return m; }
const gradMap = new THREE.DataTexture(new Uint8Array([110,185,255]), 3, 1, THREE.LuminanceFormat);
gradMap.minFilter = gradMap.magFilter = THREE.NearestFilter; gradMap.generateMipmaps = false; gradMap.needsUpdate = true;
let gfx='real'; try{ if(localStorage.getItem('ssr_gfx')==='toon') gfx='toon'; }catch(e){}
const pbr = (c,rough,metal,extra) => new THREE.MeshStandardMaterial(Object.assign({color:C(c), roughness:rough, metalness:metal, envMapIntensity:0.55}, extra));
const paint = c => {
  const col = new THREE.Color(c), lum = col.r*0.2126 + col.g*0.7152 + col.b*0.0722;
  const dark = lum < 0.08;   // keep black engines genuinely black (subtle glossy sheen without washed-out tinted reflections)
  return new THREE.MeshPhysicalMaterial({color:col.convertSRGBToLinear(), roughness:dark?0.34:0.26, metalness:0.06, clearcoat:dark?0.62:0.88, clearcoatRoughness:dark?0.22:0.12, envMapIntensity:dark?0.34:0.58});
};
const engMatCache = {}, engGeoCache = {};   // shared engine materials & primitive geometries (kept alive by freeTree)
const toon = c => { const k = gfx + '|' + c; return engMatCache[k] || (engMatCache[k] = gfx==='toon' ? new THREE.MeshToonMaterial({color:C(c), gradientMap:gradMap}) : paint(c)); };   // body colour in the current style
const toonM = c => new THREE.MeshToonMaterial({color:C(c), gradientMap:gradMap});
const E_T = { black:toonM(0x2a2b33), red:toonM(0xe53935), grey:toonM(0x9a9ca6), steel:toonM(0xd5d9e2), iron:toonM(0x454852), brass:toonM(0xf2b82e), copper:toonM(0xe0773a), coal:toonM(0x15151a),
  glass:new THREE.MeshBasicMaterial({color:C(0x1c2a3a)}), kanaGlass:new THREE.MeshBasicMaterial({color:C(0x271444)}), lamp:M.lamp,
  pupil:new THREE.MeshBasicMaterial({color:C(0x111218), depthWrite:false}),
  shine:new THREE.MeshBasicMaterial({color:C(0xffffff), depthWrite:false}),
  ol:new THREE.MeshBasicMaterial({color:C(0x10131a), side:THREE.BackSide}) };
const E_R = { black:pbr(0x16171c,0.38,0.18,{envMapIntensity:0.32}), red:paint(0xd62825), grey:pbr(0x888b94,0.45,0.35), steel:pbr(0xd8dde6,0.22,0.82,{envMapIntensity:0.82}), iron:pbr(0x464a54,0.38,0.62,{envMapIntensity:0.65}), brass:pbr(0xe8ad2c,0.20,0.90,{envMapIntensity:0.90}), copper:pbr(0xc86b3a,0.22,0.88,{envMapIntensity:0.88}), coal:pbr(0x0b0b0e,0.94,0),
  glass:pbr(0x0e1926,0.04,0.65,{envMapIntensity:1.05}), kanaGlass:pbr(0x21103c,0.06,0.72,{envMapIntensity:1.0}), lamp:E_T.lamp, pupil:E_T.pupil, shine:E_T.shine, ol:E_T.ol };
let E = gfx==='toon' ? E_T : E_R;
function applyTone(){   // filmic tone mapping in the realistic style; shared materials must be recompiled when it changes
  renderer.toneMapping = gfx==='real' ? THREE.ACESFilmicToneMapping : THREE.NoToneMapping; renderer.toneMappingExposure = 1.1;
  for(const set of [M,E_T,E_R,engMatCache]) for(const k in set) set[k].needsUpdate = true;
  skyMat.needsUpdate = true; sunSprite.material.needsUpdate = true; stars.material.needsUpdate = true;
}
function setGfx(v){ gfx = v==='toon' ? 'toon' : 'real'; E = gfx==='toon' ? E_T : E_R; try{ localStorage.setItem('ssr_gfx',gfx); }catch(e){} applyTone(); }
applyTone();

