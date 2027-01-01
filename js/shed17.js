// Sodor Steam Racers · hidden track: Shed 17 (Sodor Bio-Research), unlocked by typing "shed17" or holding the title (phones/tablets)
'use strict';
/* ---------- Shed 17 ----------
   A hidden circuit set around the Shed 17 bio-research compound: dark rain-lashed yards, glowing bio-fusion vats,
   cooling towers, overhead pipe gantries and scrapped engine shells. Unlike Lantern Hollow (a standalone mode),
   typing "shed17" in the menu — or pressing and holding the title for 1.8 s on a phone, tablet or computer —
   unseals Shed 17 and adds it directly to TRACKS so it can be raced in Single Race, Time Trial and Season.
   Repeating either gesture seals it back up. */
const SHED17_KEY='ssr_shed17_v1';
const SHED17_ENGINES=[
  {name:'Cheston',       num:'', badge:'CH', color:0x1ea896, type:'steam', scale:1.00, speed:28.2, acc:15.0, turn:1.96, line:0xd62f2c, lineEdge:0x1b1b20, tender:1.82, tenderText:'CHESTON', L:0.35, drv:[-0.6,0.5], drvR:0.5, lead:[1.25,1.7], boilerR:0.57, safetyV:true, tripleWhistle:true, tallChimney:true, ovalBuffers:true, dipFront:true, cyl:true, splashers:true, lampPos:'footC', numFill:'#ffd53d', kind:'Tender engine 4-4-0'},
  {name:'Chuff Captain', num:'', badge:'CC', color:0x5c6368, type:'steam', scale:1.04, speed:29.8, acc:11.8, turn:1.70, line:0xb33a28, lineEdge:0x1b1d20, tender:2.0,  tenderText:'CAPTAIN', L:0.8,  drv:[-0.9,0.05,1.0], lead:[1.72,2.15], boilerR:0.64, firebox:true, safetyV:true, dipFront:true, cyl:true, splashers:true, nameplate:'CHUFF', lampPos:'twin', wheelCol:0x2a2d32, wheelRim:0x5c6368, smoke:0x6f7b72, numFill:'#ff6644', kind:'Black Five 4-6-0'},
];
/* terrifying 8-bar horror score: grinding tritone drone, sparse out-of-tune music box, bowed-metal screeches, heartbeat kicks & suffocating rests */
const SHED17_SONG = [
  { mel:[[0,62,7]],                bass:[[0,38,16]],         chd:[[0,[50,51,56]]], creep:[[6,87],[12,86]],            screech:[] },
  { mel:[[2,68,6]],                bass:[[0,38,8],[8,32,8]], chd:[[0,[50,56,61]]], creep:[[11,81]],                   screech:[[8,74]] },
  { mel:[[0,63,5],[9,62,7]],       bass:[[0,39,16]],         chd:[[0,[51,54,57]]], creep:[[4,86],[14,80]],            screech:[] },
  { mel:[],                        bass:[[0,32,16]],         chd:[[0,[44,50,51]]], creep:[[2,93],[7,87],[13,86]],     screech:[[6,78]] },
  { mel:[[0,62,4],[4,61,8]],       bass:[[0,38,8],[8,37,8]], chd:[[0,[50,53,56]]], creep:[[10,82],[15,81]],           screech:[] },
  { mel:[[3,68,9]],                bass:[[0,32,16]],         chd:[[0,[44,49,50]]], creep:[[1,88]],                    screech:[[10,75]] },
  { mel:[[0,56,6],[10,55,6]],      bass:[[0,31,8],[8,38,8]], chd:[[0,[43,49,50]]], creep:[[5,80],[12,79]],            screech:[] },
  { mel:[[0,50,10]],               bass:[[0,38,16]],         chd:[[0,[44,50,56]]], creep:[[8,86],[13,87]],            screech:[[4,73]] },
];
const SHED17={
  id:'shed17', name:'Shed 17',
  track:{
    name:'Shed 17', sky:0x16241f, top:0x050a08, ground:0x2f362c, hill:0x232922, tree:0x1d261e, rocks:0.25,
    mount:0x2a332e, dust:0x464d42, verge:0x343830, blobA:0x263224, blobB:0x303c28, pines:0.7, trees:180,
    night:true, dark:true, fog:[22,220], cloud:0.14, fall:'rain', bare:true, noCottages:true, shed17:[0,-18],
    amb:{rain:0.9, thunder:0.8, clank:1.2, hiss:1.4, wind:0.04, gust:1},
    style:{step:0.175, swing:0, lead:'haunt', bass:'none', drums:'dread', arp:null, chord:'none', pad:true, drone:true, horror:true, gain:1.25},
    song:SHED17_SONG,
    key:0,
    pts:[[-45,-105],[45,-105],[100,-95],[130,-55],[120,-10],[75,5],[70,45],[115,75],[115,115],[60,122],
      [15,100],[-10,60],[-40,65],[-65,112],[-115,105],[-135,60],[-110,18],[-72,0],[-112,-35],[-125,-80],[-90,-105]],
  }
};
let shedTyped='', shedArmT=0, shedHoldT=0, shedDown=null, shedSkel=null;
const shed17Unlocked = () => TRACKS.includes(SHED17.track);
const shed17Active = () => !!(T && (T.baseDef || T.def) === SHED17.track);
function syncSeasonMode(){
  const m=MODES.find(x=>x.id==='season'); if(!m) return;
  m.tag='The championship over all '+TRACKS.length+' tracks';
  m.desc='A championship over all '+TRACKS.length+' tracks, saved automatically after every race so you can continue another day. Points each race: 10 · 8 · 6 · 5 · 4 · 3 · 2 · 1.';
}
function addShed17(save=true){
  if(!shed17Unlocked()) TRACKS.push(SHED17.track);
  const cur=CHARS[selChar];
  for(const e of SHED17_ENGINES) if(!CHARS.includes(e)){
    const at=typeof COLDY_ENGINES!=='undefined' ? CHARS.findIndex(x=>COLDY_ENGINES.includes(x)) : -1;
    if(at>=0) CHARS.splice(at,0,e); else CHARS.push(e);
  }
  const ni=CHARS.indexOf(cur); if(ni>=0) selChar=ni;
  syncSeasonMode();
  if(save) try{ localStorage.setItem(SHED17_KEY,'1'); }catch(e){}
  if($('chars')) $('chars').classList.toggle('extra', CHARS.length>41);
  if(typeof stopGalleryJob==='function') stopGalleryJob();
  if($('tracks')&&$('tracks').children.length){
    selTrack=TRACKS.indexOf(SHED17.track);
    buildMenu();
    if(state==='menu'){ showMenuTrack(); showPreview(); }
  }
}
function removeShed17(){
  const cur=CHARS[selChar];
  const i=TRACKS.indexOf(SHED17.track); if(i>=0) TRACKS.splice(i,1);
  for(const e of SHED17_ENGINES){ const ci=CHARS.indexOf(e); if(ci>=0) CHARS.splice(ci,1); }
  try{ localStorage.removeItem(SHED17_KEY); }catch(e){}
  if(selTrack>=TRACKS.length) selTrack=TRACKS.length-1;
  if(curTrack>=TRACKS.length) curTrack=TRACKS.length-1;
  const ni=CHARS.indexOf(cur); selChar = ni>=0 ? ni : Math.min(selChar, CHARS.length-1);
  syncSeasonMode();
  if($('chars')) $('chars').classList.toggle('extra', CHARS.length>41);
  if(typeof stopGalleryJob==='function') stopGalleryJob();
  if($('tracks')&&$('tracks').children.length){
    buildMenu();
    if(state==='menu'){ showMenuTrack(); showPreview(); }
  }
}
function askShed17(){
  if(state!=='menu'||openOverlay()) return;
  shedTyped='';
  if(AC){ const t=tnow(); clang(t,240,0.08,sfxGain,1.1); bell(t+0.15,311,0.08,sfxGain,1.6); }
  if(!shed17Unlocked()) ask('Shed 17 was struck from the Sodor railway maps after the bio-fusion incidents. Unseal the compound to unlock Shed 17, Cheston and Chuff Captain?','ADD SHED 17',()=>{ addShed17(true); if(AC) sfx.pickup(); });
  else ask('Shed 17 is already in the track list. Seal the compound and hide Shed 17, Cheston and Chuff Captain again?','HIDE SHED 17',()=>{ removeShed17(); if(AC) sfx.click(); });
}
function shedKeyChar(e){   // letters via keyLetter (French/international layouts too) plus digits 0-9 (including unshifted AZERTY Digit keys)
  const l=keyLetter(e); if(l) return l;
  if(/^[0-9]$/.test(e.key||'')) return e.key;
  const m=/^(?:Digit|Numpad)([0-9])$/.exec(e.code||''); return m?m[1]:'';
}
addEventListener('keydown',e=>{
  if(e.repeat||state!=='menu'||openOverlay()||(e.target&&e.target.tagName==='INPUT')){ shedTyped=''; return; }
  const ch=shedKeyChar(e); if(!ch) return;
  shedTyped=(shedTyped+ch).slice(-6);
  if(shedTyped==='shed17') askShed17();
});
/* non-textual unlock for phones, tablets and desktop: press and hold the title for 1.8 s */
const shedTitle = document.querySelector('#mHome h1');
function shedCancelHold(){
  clearTimeout(shedArmT); clearTimeout(shedHoldT); shedArmT=shedHoldT=0; shedDown=null;
  if(shedTitle) shedTitle.classList.remove('shed-arm');
}
if(shedTitle){
  shedTitle.addEventListener('pointerdown',e=>{
    if(state!=='menu'||menuStep!=='home'||openOverlay()) return;
    if(e.button!==undefined && e.button!==0 && e.pointerType==='mouse') return;
    shedCancelHold(); shedDown={id:e.pointerId, x:e.clientX, y:e.clientY};
    shedArmT=setTimeout(()=>{ if(shedDown) shedTitle.classList.add('shed-arm'); }, 450);
    shedHoldT=setTimeout(()=>{
      const ok=!!shedDown && state==='menu' && menuStep==='home' && !openOverlay();
      shedCancelHold();
      if(ok){ window.shedSuppressClick=true; askShed17(); }
    }, 1800);
  });
  shedTitle.addEventListener('pointermove',e=>{
    if(shedDown && e.pointerId===shedDown.id && Math.hypot(e.clientX-shedDown.x, e.clientY-shedDown.y)>14) shedCancelHold();
  });
  for(const ev of ['pointerup','pointercancel','pointerleave']) shedTitle.addEventListener(ev, shedCancelHold);
}

/* ---------- Skeleton Thomas (Thomas' Clone) at the finish line of Shed 17 ---------- */
function getShedNumTex(){
  if(texCache.shedNum1) return texCache.shedNum1;
  return texCache.shedNum1=canvasTex(128,128,(g)=>{
    g.scale(2,2); g.save(); g.translate(32,35); g.rotate(-0.18);
    g.font='bold 52px Arial'; g.textAlign='center'; g.textBaseline='middle';
    g.lineWidth=8; g.lineJoin='round'; g.strokeStyle='#150c0c'; g.strokeText('1',0,0);
    g.fillStyle='#a89852'; g.fillText('1',0,0);
    g.restore();
    // grime cracks across the faded #1
    g.strokeStyle='rgba(16,12,10,.78)'; g.lineWidth=2.2;
    g.beginPath(); g.moveTo(14,12); g.lineTo(30,34); g.lineTo(25,52); g.moveTo(30,34); g.lineTo(48,46); g.stroke();
  });
}
function buildSkeletonThomas(){
  const g=new THREE.Group();
  const hull=lam(nat(0x1f4052)), dark=lam(nat(0x0c0f10)), rust=lam(nat(0x4a231c)), line=lam(nat(0x5c1f1c));
  const bone=new THREE.MeshStandardMaterial({color:C(0xe6dfc8), roughness:0.78, metalness:0.05, emissive:C(0x1f2818), emissiveIntensity:0.22});
  const boneDark=lam(nat(0x8e8670)), socket=new THREE.MeshBasicMaterial({color:C(0x040705)});
  const eyeMat=new THREE.MeshBasicMaterial({color:C(0x66ff88)}), lampMat=new THREE.MeshBasicMaterial({color:C(0xff2c1c)});
  const box=(w,h,d,m,x,y,z,p=g)=>mesh(new THREE.BoxGeometry(w,h,d),m,x,y,z,p);
  const cyl=(r1,r2,l,m,x,y,z,rz,p=g)=>{ const o=mesh(new THREE.CylinderGeometry(r1,r2,l,16),m,x,y,z,p); if(rz) o.rotation.x=Math.PI/2; return o; };
  // corroded #1 E2 tank-engine shell
  box(1.60,0.26,3.2,dark,0,0.62,0);
  box(1.68,0.12,3.1,rust,0,0.78,0);
  box(1.70,0.06,3.14,line,0,0.82,0);
  box(1.66,0.40,0.16,line,0,0.66,1.62);
  for(const x of [-0.52,0.52]){ cyl(0.11,0.11,0.22,dark,x,0.66,1.76,true); cyl(0.17,0.17,0.06,rust,x,0.66,1.90,true); }
  cyl(0.60,0.60,1.75,hull,0,1.42,0.34,true);
  // side tanks with cracked #1
  const nMat=new THREE.MeshBasicMaterial({map:getShedNumTex(), transparent:true});
  for(const sx of [-1,1]){
    box(0.36,0.86,1.62,hull,sx*0.66,1.27,0.40);
    for(const y of [0.92,1.62]) box(0.02,0.05,1.52,line,sx*0.845,y,0.40);
    const np=mesh(new THREE.PlaneGeometry(0.62,0.62),nMat,sx*0.852,1.27,0.40,g); np.rotation.y=sx*Math.PI/2;
    for(const z of [-1.0,0,1.0]){ const w=cyl(0.41,0.41,0.18,dark,sx*0.78,0.41,z,false); w.rotation.z=Math.PI/2; }
  }
  // cab, tarnished dome & crooked funnel
  box(1.50,1.45,1.05,hull,0,1.6,-0.95);
  const roof=cyl(0.86,0.86,1.25,dark,0,2.30,-0.95,true); roof.scale.set(1,1,0.3);
  mesh(new THREE.SphereGeometry(0.26,12,10),rust,0,2.0,-0.02,g);
  const fn=cyl(0.20,0.15,0.72,dark,0,2.32,1.28,false); fn.rotation.z=0.14;
  // cracked open smokebox ring revealing hollow dark cavity + bio-green glow inside
  const ring=mesh(new THREE.TorusGeometry(0.62,0.09,8,20),dark,0,1.42,1.58,g); ring.rotation.z=0.05;
  cyl(0.58,0.58,0.42,socket,0,1.42,1.42,true);
  const innerGlow=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:C(0x3aff7a),transparent:true,opacity:0.75,depthWrite:false,fog:false}));
  innerGlow.position.set(0,1.42,1.45); innerGlow.scale.set(2.4,2.4,1); g.add(innerGlow);
  // exposed skeletal ribcage bursting out of the open smokebox
  for(let r=0;r<4;r++){
    const rz=1.52+r*0.18, rr=0.58-r*0.04;
    for(const sx of [-1,1]){
      const rib=mesh(new THREE.TorusGeometry(rr,0.048,6,14,Math.PI*0.62),bone,sx*0.04,1.38-r*0.05,rz,g);
      rib.rotation.y=sx*0.42; rib.rotation.z=sx>0?-0.95:Math.PI+0.95-Math.PI*0.62;
    }
  }
  box(0.11,0.92,0.10,bone,0,1.26,1.88);   // sternum / spine strut
  // sculpted screaming skull bursting forward
  const skull=new THREE.Group(); skull.position.set(0,1.48,2.08); g.add(skull);
  const cran=mesh(new THREE.SphereGeometry(0.46,16,14),bone,0,0.06,0,skull); cran.scale.set(0.95,1.08,1.02);
  const cheek=mesh(new THREE.SphereGeometry(0.32,14,10),bone,0,-0.20,0.16,skull); cheek.scale.set(1.05,0.62,0.82);   // rounded cheekbones / upper jaw
  // hollow eye sockets + glowing bio-green pinpoints
  const eyes=[];
  for(const sx of [-1,1]){
    const sock=mesh(new THREE.SphereGeometry(0.145,10,8),socket,sx*0.18,0.08,0.36,skull); sock.scale.set(1.0,1.15,0.65);
    const e=mesh(new THREE.SphereGeometry(0.055,8,8),eyeMat,sx*0.18,0.07,0.44,skull); eyes.push(e);
    const eg=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:C(0x66ff88),transparent:true,opacity:0.85,depthWrite:false,fog:false}));
    eg.position.set(sx*0.18,0.07,0.46); eg.scale.set(0.55,0.55,1); skull.add(eg); eyes.push(eg);
  }
  // dark triangular nose cavity
  mesh(new THREE.ConeGeometry(0.075,0.16,3),socket,0,-0.10,0.42,skull);
  // curved upper teeth arch
  for(let i=-3;i<=3;i++){ const a=i*0.16; mesh(new THREE.BoxGeometry(0.054,0.11,0.055),bone,Math.sin(a)*0.34,-0.34,0.10+Math.cos(a)*0.27,skull).rotation.y=a; }
  // articulated lower jaw (chatters / opens wide in the finale)
  const jaw=new THREE.Group(); jaw.position.set(0,-0.32,0.08); skull.add(jaw);
  const chin=mesh(new THREE.SphereGeometry(0.24,12,8),boneDark,0,-0.17,0.14,jaw); chin.scale.set(1.08,0.44,0.88);
  for(let i=-3;i<=3;i++){ const a=i*0.16; mesh(new THREE.BoxGeometry(0.05,0.095,0.05),bone,Math.sin(a)*0.30,-0.08,0.04+Math.cos(a)*0.27,jaw).rotation.y=a; }
  // eerie red headlamp + ground bio-green aura pool
  box(0.22,0.22,0.18,dark,-0.44,0.92,1.62);
  mesh(new THREE.CircleGeometry(0.075,10),lampMat,-0.44,0.92,1.72,g);
  const pool=mesh(new THREE.CircleGeometry(5.2,20),new THREE.MeshBasicMaterial({map:glowTex,color:C(0x36ff76),transparent:true,opacity:0.55,depthWrite:false}),0,0.09,0.8,g);
  pool.rotation.x=-Math.PI/2;
  g.scale.setScalar(1.28);
  g.userData={skull, jaw, eyes, innerGlow, pool};
  return g;
}
function attachSkeletonThomas(parent, anim){
  const m=buildSkeletonThomas();
  const lx=T.px[0]+T.tx[0]*1.8, lz=T.pz[0]+T.tz[0]*1.8;
  m.position.set(lx, -5.2, lz);
  m.rotation.y=Math.atan2(-T.tx[0], -T.tz[0]);
  m.visible=false; parent.add(m);
  const st={ m, rise:0, shown:false, boomed:false, lx, lz, baseY:-5.2 };
  shedSkel=st;
  anim.push((dt,t)=>{
    if(shedSkel!==st) return;
    const want = state==='race' && player && (player.lap>=raceLaps || player.finished);
    if(want && !st.shown){
      st.shown=true; m.visible=true;
      if(AC && !st.boomed){ st.boomed=true; clang(tnow(),145,0.16,sfxGain,2.2); }
    }
    if(!st.shown) return;
    st.rise = Math.min(1, st.rise + dt*0.85);
    const e = 1 - (1-st.rise)**3;
    const jitter = player && player.finished ? 0.10 : 0.03;
    m.position.set(lx+Math.sin(t*31)*jitter, st.baseY*(1-e)+Math.sin(t*5)*0.08, lz+Math.cos(t*27)*jitter);
    const u=m.userData;
    u.jaw.rotation.x = 0.28 + (player&&player.finished?0.48:0.18)*(0.5+0.5*Math.sin(t*(player&&player.finished?17:9)));
    u.skull.rotation.z = Math.sin(t*13)*(player&&player.finished?0.09:0.03);
    u.innerGlow.scale.setScalar(2.4 + Math.sin(t*8)*0.45);
    u.pool.material.opacity = 0.35 + 0.25*(0.5+0.5*Math.sin(t*4.5));
    const flicker = Math.sin(t*29)>-0.6 ? 1 : 0.25;
    for(const em of u.eyes) if(em.isSprite) em.material.opacity=0.85*flicker;
  });
}
function shed17FinishSound(){
  if(!shed17Active()) return false;
  if(AC){
    const t=tnow();
    // unsettling metallic shriek + dissonant ghost whistle chord instead of victory fanfare
    clang(t,110,0.22,sfxGain,2.8);
    clang(t+0.12,233,0.14,sfxGain,2.2);
    for(const f of [311,329,622]) tone(t+0.05,'sawtooth',f,0.06,0.04,0.8,1.6,filt('bandpass',950,sfxGain,2.2),{f2:f*0.82,glide2:2.2,vib:9,vibDepth:0.025});
    noiseHit(t,0.18,0.05,0.6,1.8,sfxGain,{type:'bandpass',f:650,f2:1900,q:1.8});
    musicHold=t+3.2; musicMode='results'; musicStep=0;
  }
  if(shedSkel){ shedSkel.shown=true; shedSkel.rise=1; shedSkel.m.visible=true; shedSkel.m.position.y=0; shedSkel.m.userData.jaw.rotation.x=0.58; }
  return true;
}
function shed17FinishCam(ox, oy){
  if(!shed17Active() || !player || !player.finished || !shedSkel || !shedSkel.shown) return false;
  if(shedSkel.rise>=1 && shedSkel.m.position.y<0) shedSkel.m.position.y=0;
  const cx=T.px[0]-T.tx[0]*11.5+ox, cz=T.pz[0]-T.tz[0]*11.5;
  camera.position.set(cx, 3.0+oy, cz);
  camera.lookAt(shedSkel.lx, 2.05, shedSkel.lz);
  return true;
}
try{ if(localStorage.getItem(SHED17_KEY)==='1') addShed17(false); }catch(e){}
