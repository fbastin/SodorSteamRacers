// Sodor Steam Racers · renderer, scene, camera and lights; saved settings and quality levels
'use strict';
/* ---------- three setup ---------- */
const renderer = (()=>{ try{ return new THREE.WebGLRenderer({canvas:document.getElementById('gl'), antialias:true}); }
  catch(e){   // no 3D in this browser (turned off, or a graphics card it does not trust): say so rather than leave a blank page
    if(window.THREE) document.body.innerHTML = '<div style="padding:40px;font-size:20px;max-width:760px"><p>This game needs 3D graphics (WebGL), which this browser has turned off or cannot use here.</p>'
      + '<p>Turn on hardware acceleration in the browser\'s settings (Chrome: Settings › System · Edge: Settings › System and performance · Firefox: Settings › General › Performance), restart the browser and reload this page. Updating the graphics driver, or another browser, can also help.</p></div>';
    throw e; } })();
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.outputEncoding = THREE.sRGBEncoding;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(65, 1, 0.3, 1100);
const hemi = new THREE.HemisphereLight(0xffffff, new THREE.Color(0x787b82).convertSRGBToLinear(), 0.70); scene.add(hemi);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const sun = new THREE.DirectionalLight(new THREE.Color(0xfff1d6).convertSRGBToLinear(), 1.0); scene.add(sun); scene.add(sun.target);
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.03;
{ const c = sun.shadow.camera; c.left = -60; c.right = 60; c.top = 60; c.bottom = -60; c.near = 1; c.far = 260; c.updateProjectionMatrix(); }
function resize(){ const w=Math.max(1,innerWidth), h=Math.max(1,innerHeight); renderer.setSize(w, h, false); camera.aspect = w/h; camera.updateProjectionMatrix(); }
addEventListener('resize', resize); resize();

const $ = id => document.getElementById(id);
const rand = (a,b) => a + Math.random()*(b-a);
const clamp = (v,a,b) => Math.max(a, Math.min(b, v));
const angDiff = (a,b) => Math.atan2(Math.sin(a-b), Math.cos(a-b));
/* ---------- settings: quality, volumes, camera (kept in the browser) ---------- */
const QUAL = { low:{pr:1, shadow:0, veg:0.35, snow:500, ground:120}, medium:{pr:1.5, shadow:1024, veg:0.65, snow:900, ground:150}, high:{pr:2, shadow:2048, veg:1, snow:1400, ground:200} };
const touchDevice = typeof navigator!=='undefined' && ((navigator.maxTouchPoints||0)>0 || 'ontouchstart' in window);
const WEATHERS = [
  {id:'', name:'Auto'}, {id:'day', name:'Day'}, {id:'dusk', name:'Dusk'},
  {id:'night', name:'Night'}, {id:'rain', name:'Rain'}, {id:'snow', name:'Snow'},
];
const WEATHER_IDS = WEATHERS.map(w=>w.id);
const settings = { quality: touchDevice ? 'medium' : 'high', musicVol:0.8, sfxVol:1, cam:1, fx:!touchDevice, autoQ:true, fpsShow:false,
  steer:'stick', swap:false, laps:3, rivals:7, items:true, mirror:false, weather:'' };   // laps/rivals/items/mirror/weather: race settings; steer/swap: touch controls
try{ const s=JSON.parse(localStorage.getItem('ssr_settings'));
  if(s&&typeof s==='object'){ if(QUAL[s.quality]) settings.quality=s.quality;
    for(const k of ['musicVol','sfxVol']) if(typeof s[k]==='number'&&isFinite(s[k])) settings[k]=clamp(s[k],0,1);
    if([0,1,2].includes(s.cam)) settings.cam=s.cam;
    if(['stick','buttons','sides'].includes(s.steer)) settings.steer=s.steer;
    if(WEATHER_IDS.includes(s.weather)) settings.weather=s.weather;
    if(Number.isInteger(s.laps)&&s.laps>=1&&s.laps<=9) settings.laps=s.laps;
    if(Number.isInteger(s.rivals)&&s.rivals>=0&&s.rivals<=99) settings.rivals=s.rivals;
    for(const k of ['fx','autoQ','fpsShow','swap','items','mirror']) if(typeof s[k]==='boolean') settings[k]=s[k]; } }catch(e){}
function saveSettings(){ try{ localStorage.setItem('ssr_settings', JSON.stringify(settings)); }catch(e){} }
function applyQuality(){   // pixel density and shadows; vegetation density is read when a track is built
  const q=QUAL[settings.quality], sh=q.shadow>0;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1, q.pr)); resize();
  renderer.shadowMap.enabled=sh; sun.castShadow=sh;
  if(sh&&sun.shadow.mapSize.x!==q.shadow){ sun.shadow.mapSize.set(q.shadow,q.shadow); if(sun.shadow.map){ sun.shadow.map.dispose(); sun.shadow.map=null; } }
  else if(!sh&&sun.shadow.map){ sun.shadow.map.dispose(); sun.shadow.map=null; }
}
applyQuality();

THREE.Color.prototype.setS = function(h){ return this.setHex(h).convertSRGBToLinear(); };
const C = c => new THREE.Color(c).convertSRGBToLinear();   // sRGB colour -> linear, for physically correct lighting
const lam = c => new THREE.MeshLambertMaterial({color:C(c)});
const M = { black:lam(0x1b1b1f), red:lam(0xc0392b), grey:lam(0x8d8d92), steel:lam(0xb9bcc4), trunk:lam(0x6b4423), white:lam(0xffffff) };

