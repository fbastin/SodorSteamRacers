// Sodor Steam Racers · hidden track: Coldy Fell (inspired by THOMAS ADVENTURE), unlocked by typing "coldyfell" or "robert", or holding HOW TO PLAY (phones/tablets)
'use strict';
/* ---------- Coldy Fell ----------
   A hidden digital-purgatory circuit set across Coldy Fell and the corrupted Sodor simulation:
   the Four Towers (one collapsed), the Warehouse with stasis canisters, Percy's abandoned station,
   MOTHER's lone hill cottage, flickering glitch monoliths, and ONE materializing at the finish line on the final lap.
   Typing "coldyfell" or "robert" in the menu — or pressing and holding HOW TO PLAY for 1.8 s on a phone, tablet or computer —
   unseals Coldy Fell and adds it to TRACKS alongside three unlockable engines: ONE, Robert (Robert Whitmore), and Angus.
   Repeating either gesture seals it back up. */
const COLDY_KEY='ssr_coldyfell_v1';
const COLDY_ENGINES=[
  {name:'ONE',    num:'1', badge:'1?', color:0x101424, type:'steam', tanks:true, scale:1.00, speed:29.5, acc:15.4, turn:1.98, line:0xd81e2c, lineEdge:0x06070d, boilerR:0.59, dipFront:true, dipBack:true, smoke:0xc81d38, lampPos:'footR', wheelCol:0x141620, wheelRim:0xd81e2c, numFill:'#ff2a3c', numOut:'#0a0b12', kind:'Corrupted entity 0-6-0'},
  {name:'Robert', num:'',  badge:'R',  color:0x2b5073, type:'steam', tanks:true, scale:1.00, speed:28.4, acc:15.6, turn:2.02, line:0x8c3a32, lineEdge:0x1a1e26, boilerR:0.59, dipFront:true, dipBack:true, nameplate:'ROBERT', smoke:0xc2ccd6, lampPos:'footL', wheelCol:0x243447, wheelRim:0x9aa4b0, numFill:'#d8dce4', kind:'Lost tank engine 0-6-0'},
  {name:'Angus',  num:'',  badge:'AN', color:0x2c332d, type:'steam', scale:1.01, speed:29.0, acc:13.8, turn:1.82, line:0xb8462a, lineEdge:0x141618, tender:1.86, tenderText:'ANGUS', L:0.45, drv:[-0.65,0.45], drvR:0.49, lead:[1.30,1.72], boilerR:0.58, firebox:true, safetyV:true, cyl:true, splashers:true, nameplate:'ANGUS', lampPos:'footR', wheelCol:0x1d201e, wheelRim:0xb8462a, smoke:0x5e665c, numFill:'#e0a84b', kind:'Dark tender engine 4-4-0'},
];
/* unsettling 8-bar psychological-horror score in C# Phrygian: broken nursery music box, hollow void drone, jagged static swells & sparse dread pulse */
const COLDY_SONG = [
  { mel:[[0,61,6],[8,62,6]],       bass:[[0,37,16]],         chd:[[0,[49,50,55]]], creep:[[4,85],[10,86],[14,80]],    screech:[] },
  { mel:[[0,61,5],[7,56,7]],       bass:[[0,37,8],[8,31,8]], chd:[[0,[49,55,56]]], creep:[[2,85],[11,79]],            screech:[[9,73]] },
  { mel:[[2,64,5],[9,62,7]],       bass:[[0,38,16]],         chd:[[0,[50,52,55]]], creep:[[5,88],[13,86]],            screech:[] },
  { mel:[],                        bass:[[0,31,16]],         chd:[[0,[43,49,50]]], creep:[[1,92],[6,85],[12,80]],     screech:[[7,76]] },
  { mel:[[0,61,4],[6,60,8]],       bass:[[0,37,8],[8,36,8]], chd:[[0,[49,52,55]]], creep:[[8,84],[14,79]],            screech:[] },
  { mel:[[2,67,8]],                bass:[[0,31,16]],         chd:[[0,[43,49,55]]], creep:[[3,91],[11,85]],            screech:[[10,74]] },
  { mel:[[0,56,6],[9,55,6]],       bass:[[0,30,8],[8,37,8]], chd:[[0,[42,48,49]]], creep:[[4,80],[12,79]],            screech:[] },
  { mel:[[0,49,10]],               bass:[[0,37,16]],         chd:[[0,[43,49,55]]], creep:[[6,85],[13,86]],            screech:[[5,72]] },
];
const COLDY={
  id:'coldyfell', name:'Coldy Fell',
  track:{
    name:'Coldy Fell', sky:0x1c1428, top:0x06040e, ground:0x2d2b38, hill:0x232030, tree:0x1f1d2a, rocks:0.22,
    mount:0x362f44, dust:0x4a4658, verge:0x2b2833, blobA:0x282436, blobB:0x322c42, pines:0.85, trees:170,
    night:true, dark:true, snow:true, fall:'snow', fog:[20,210], cloud:0.16, bare:true, noCottages:true, peaks:1.15, coldyfell:[0,-14],
    amb:{howl:0.9, wind:0.045, owl:0.7, clank:0.8, hiss:0.9, gust:1},
    style:{step:0.165, swing:0, lead:'haunt', bass:'none', drums:'dread', arp:null, chord:'none', pad:true, drone:true, horror:true, gain:1.2},
    song:COLDY_SONG,
    key:0,
    pts:[[-45,-108],[45,-108],[102,-96],[134,-56],[126,-6],[84,24],[118,66],[108,108],[56,120],
      [6,94],[-32,114],[-88,112],[-128,76],[-124,24],[-82,-6],[-118,-48],[-106,-94]],
  }
};
let coldyTyped='', coldyArmT=0, coldyHoldT=0, coldyDown=null, coldyOne=null;
const coldyUnlocked = () => TRACKS.includes(COLDY.track);
const coldyActive = () => !!(T && (T.baseDef || T.def) === COLDY.track);
function addColdyFell(save=true){
  if(!coldyUnlocked()) TRACKS.push(COLDY.track);
  for(const e of COLDY_ENGINES) if(!CHARS.includes(e)) CHARS.push(e);
  if(typeof syncSeasonMode==='function') syncSeasonMode();
  if(save) try{ localStorage.setItem(COLDY_KEY,'1'); }catch(e){}
  if($('chars')) $('chars').classList.toggle('extra', CHARS.length>41);
  if(typeof stopGalleryJob==='function') stopGalleryJob();
  if($('tracks')&&$('tracks').children.length){
    selTrack=TRACKS.indexOf(COLDY.track);
    buildMenu();
    if(state==='menu'){ showMenuTrack(); showPreview(); }
  }
}
function removeColdyFell(){
  const cur=CHARS[selChar];
  const i=TRACKS.indexOf(COLDY.track); if(i>=0) TRACKS.splice(i,1);
  for(const e of COLDY_ENGINES){ const ci=CHARS.indexOf(e); if(ci>=0) CHARS.splice(ci,1); }
  try{ localStorage.removeItem(COLDY_KEY); }catch(e){}
  if(selTrack>=TRACKS.length) selTrack=TRACKS.length-1;
  if(curTrack>=TRACKS.length) curTrack=TRACKS.length-1;
  const ni=CHARS.indexOf(cur); selChar = ni>=0 ? ni : Math.min(selChar, CHARS.length-1);
  if(typeof syncSeasonMode==='function') syncSeasonMode();
  if($('chars')) $('chars').classList.toggle('extra', CHARS.length>41);
  if(typeof stopGalleryJob==='function') stopGalleryJob();
  if($('tracks')&&$('tracks').children.length){
    buildMenu();
    if(state==='menu'){ showMenuTrack(); showPreview(); }
  }
}
function askColdyFell(){
  if(state!=='menu'||openOverlay()) return;
  coldyTyped='';
  if(AC){ const t=tnow(); bell(t,330,0.09,sfxGain,1.4); bell(t+0.18,311,0.09,sfxGain,1.8); tone(t+0.05,'sine',155,0.07,0.04,0.3,0.9,sfxGain,{f2:110,glide2:1.1}); }
  if(!coldyUnlocked()) ask('Beyond Coldy Fell the railway no longer matches the map — four towers stand in the dark, and something wearing #1 is watching. Enter the simulation to unlock Coldy Fell, ONE, Robert and Angus?','ENTER COLDY FELL',()=>{ addColdyFell(true); if(AC) sfx.pickup(); });
  else ask('Coldy Fell is already in the track list. Shut down the simulation and hide Coldy Fell, ONE, Robert and Angus again?','HIDE COLDY FELL',()=>{ removeColdyFell(); if(AC) sfx.click(); });
}
addEventListener('keydown',e=>{
  if(e.repeat||state!=='menu'||openOverlay()||(e.target&&e.target.tagName==='INPUT')){ coldyTyped=''; return; }
  const l=keyLetter(e); if(!l) return;
  coldyTyped=(coldyTyped+l).slice(-9);
  if(coldyTyped==='coldyfell'||coldyTyped.endsWith('robert')) askColdyFell();
});
/* non-textual unlock for phones, tablets and desktop: press and hold HOW TO PLAY for 1.8 s on the home screen */
const coldyBtn = $('howBtn');
let coldySuppressClick = false;
function coldyCancelHold(){
  clearTimeout(coldyArmT); clearTimeout(coldyHoldT); coldyArmT=coldyHoldT=0; coldyDown=null;
  if(coldyBtn) coldyBtn.classList.remove('coldy-arm');
}
if(coldyBtn){
  coldyBtn.addEventListener('click',e=>{
    if(coldySuppressClick){ coldySuppressClick=false; e.stopImmediatePropagation(); e.preventDefault(); }
  }, true);
  coldyBtn.addEventListener('pointerdown',e=>{
    if(state!=='menu'||menuStep!=='home'||openOverlay()) return;
    if(e.button!==undefined && e.button!==0 && e.pointerType==='mouse') return;
    coldyCancelHold(); coldyDown={id:e.pointerId, x:e.clientX, y:e.clientY};
    coldyArmT=setTimeout(()=>{ if(coldyDown) coldyBtn.classList.add('coldy-arm'); }, 450);
    coldyHoldT=setTimeout(()=>{
      const ok=!!coldyDown && state==='menu' && menuStep==='home' && !openOverlay();
      coldyCancelHold();
      if(ok){ coldySuppressClick=true; askColdyFell(); }
    }, 1800);
  });
  coldyBtn.addEventListener('pointermove',e=>{
    if(coldyDown && e.pointerId===coldyDown.id && Math.hypot(e.clientX-coldyDown.x, e.clientY-coldyDown.y)>14) coldyCancelHold();
  });
  for(const ev of ['pointerup','pointercancel','pointerleave']) coldyBtn.addEventListener(ev, coldyCancelHold);
}

/* ---------- Coldy Fell landmarks: Four Towers (one collapsed), Warehouse, Percy's Old Station, MOTHER's Cottage & Glitch Monoliths ---------- */
function getColdySignTex(){
  if(texCache.coldySign) return texCache.coldySign;
  return texCache.coldySign = canvasTex(512,128,(g,w,h)=>{
    g.fillStyle='#0d0a16'; g.fillRect(0,0,w,h);
    g.strokeStyle='#d81e2c'; g.lineWidth=6; g.strokeRect(5,5,w-10,h-10);
    // subtle horizontal scanlines & static bars
    g.fillStyle='rgba(216,30,44,.14)'; for(let y=10;y<h-10;y+=8) g.fillRect(8,y,w-16,2);
    g.fillStyle='rgba(92,224,255,.16)'; g.fillRect(28,36,110,4); g.fillRect(340,86,130,3);
    g.font='bold 48px "Courier New", monospace'; g.textAlign='center'; g.textBaseline='middle';
    g.fillStyle='rgba(92,224,255,.55)'; g.fillText('COLDY FELL', w/2-3, h/2-11);
    g.fillStyle='rgba(255,42,60,.88)'; g.fillText('COLDY FELL', w/2+2, h/2-9);
    g.fillStyle='#f0e8f4'; g.fillText('COLDY FELL', w/2, h/2-10);
    g.font='bold 18px "Courier New", monospace'; g.fillStyle='#ff5b6c';
    g.fillText('SECTOR 01  //  BE REALLY USEFUL', w/2, h/2+32);
  });
}
function getGlitchNumTex(){
  if(texCache.coldyNum1) return texCache.coldyNum1;
  return texCache.coldyNum1 = canvasTex(128,128,(g)=>{
    g.scale(2,2);
    g.font='bold 52px Arial'; g.textAlign='center'; g.textBaseline='middle';
    g.fillStyle='rgba(70,220,255,.65)'; g.fillText('1',29,34);
    g.fillStyle='rgba(255,30,52,.95)'; g.fillText('1',34,36);
    g.lineWidth=4; g.strokeStyle='#07060d'; g.strokeText('1',32,35);
    g.fillStyle='#10121e'; g.fillRect(10,27,44,4); g.fillRect(16,41,34,3);
  });
}
function buildOneApparition(){   // towering corrupted ONE / MOTHER manifestation watching the finish gantry on the final lap
  const g=new THREE.Group();
  const hull=lam(nat(0x0d1020)), dark=lam(nat(0x06060c)), crim=new THREE.MeshBasicMaterial({color:C(0xe61c34)}), cyan=new THREE.MeshBasicMaterial({color:C(0x52e0ff)});
  const faceMat=new THREE.MeshStandardMaterial({color:C(0xc8c0d4), roughness:0.7, metalness:0.05, emissive:C(0x280c18), emissiveIntensity:0.35});
  const eyeSock=new THREE.MeshBasicMaterial({color:C(0x050308)});
  const box=(w,h,d,m,x,y,z,p=g)=>mesh(new THREE.BoxGeometry(w,h,d),m,x,y,z,p);
  const cyl=(r1,r2,l,m,x,y,z,rz,p=g)=>{ const o=mesh(new THREE.CylinderGeometry(r1,r2,l,16),m,x,y,z,p); if(rz) o.rotation.x=Math.PI/2; return o; };
  // dark inverted E2 silhouette
  box(1.62,0.26,3.2,dark,0,0.62,0);
  box(1.70,0.10,3.14,crim,0,0.80,0);
  box(1.66,0.38,0.16,crim,0,0.66,1.62);
  cyl(0.60,0.60,1.76,hull,0,1.42,0.34,true);
  const nMat=new THREE.MeshBasicMaterial({map:getGlitchNumTex(), transparent:true});
  for(const sx of [-1,1]){
    box(0.36,0.86,1.62,hull,sx*0.66,1.27,0.40);
    for(const y of [0.92,1.62]) box(0.025,0.05,1.54,crim,sx*0.848,y,0.40);
    const np=mesh(new THREE.PlaneGeometry(0.64,0.64),nMat,sx*0.855,1.27,0.40,g); np.rotation.y=sx*Math.PI/2;
    for(const z of [-1.0,0,1.0]){ const w=cyl(0.41,0.41,0.18,dark,sx*0.78,0.41,z,false); w.rotation.z=Math.PI/2; }
  }
  box(1.50,1.46,1.05,hull,0,1.6,-0.95);
  const roof=cyl(0.86,0.86,1.26,dark,0,2.30,-0.95,true); roof.scale.set(1,1,0.3);
  cyl(0.19,0.16,0.72,dark,0,2.32,1.26,false);
  // stark eerie mask face with hollow black sockets and piercing red eyes
  const head=new THREE.Group(); head.position.set(0,1.42,1.52); g.add(head);
  const disc=mesh(new THREE.CylinderGeometry(0.56,0.56,0.18,22),faceMat,0,0,0,head); disc.rotation.x=Math.PI/2;
  const eyes=[];
  for(const sx of [-1,1]){
    const s=mesh(new THREE.SphereGeometry(0.145,10,8),eyeSock,sx*0.21,0.12,0.08,head); s.scale.set(1.0,1.22,0.45);
    const e=mesh(new THREE.SphereGeometry(0.052,8,8),crim,sx*0.21,0.12,0.14,head); eyes.push(e);
    const eg=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:C(0xff243c),transparent:true,opacity:0.9,depthWrite:false,fog:false}));
    eg.position.set(sx*0.21,0.12,0.18); eg.scale.set(0.65,0.65,1); head.add(eg); eyes.push(eg);
  }
  // wide static grin slit
  box(0.46,0.06,0.06,eyeSock,0,-0.20,0.09,head);
  // orbiting digital glitch rings around ONE
  const rings=[];
  for(let k=0;k<2;k++){
    const r=mesh(new THREE.TorusGeometry(1.75+k*0.42,0.035,6,28), k?cyan:crim, 0,1.55,0.3, g);
    r.rotation.set(k?0.7:-0.5, k*0.8, 0.3); rings.push(r);
  }
  const pool=mesh(new THREE.CircleGeometry(5.6,22),new THREE.MeshBasicMaterial({map:glowTex,color:C(0xe61c34),transparent:true,opacity:0.5,depthWrite:false}),0,0.09,0.7,g);
  pool.rotation.x=-Math.PI/2;
  g.scale.setScalar(1.32);
  g.userData={head, eyes, rings, pool};
  return g;
}
function attachOneApparition(parent, anim){
  const m=buildOneApparition();
  const lx=T.px[0]+T.tx[0]*1.8, lz=T.pz[0]+T.tz[0]*1.8;
  m.position.set(lx, -5.4, lz);
  m.rotation.y=Math.atan2(-T.tx[0], -T.tz[0]);
  m.visible=false; parent.add(m);
  const st={ m, rise:0, shown:false, boomed:false, lx, lz, baseY:-5.4 };
  coldyOne=st;
  anim.push((dt,t)=>{
    if(coldyOne!==st) return;
    const want = state==='race' && player && (player.lap>=raceLaps || player.finished);
    if(want && !st.shown){
      st.shown=true; m.visible=true;
      if(AC && !st.boomed){ st.boomed=true; bell(tnow(),220,0.16,sfxGain,2.4); clang(tnow()+0.08,155,0.14,sfxGain,2.0); }
    }
    if(!st.shown) return;
    st.rise = Math.min(1, st.rise + dt*0.85);
    const e = 1 - (1-st.rise)**3;
    const gl = Math.sin(t*37)>0.86 ? (player&&player.finished?0.22:0.09) : 0;
    m.position.set(lx+Math.sin(t*41)*gl, st.baseY*(1-e)+Math.sin(t*3.8)*0.12, lz+Math.cos(t*33)*gl);
    const u=m.userData;
    u.head.rotation.z = Math.sin(t*9)*(player&&player.finished?0.12:0.04) + (gl?0.16:0);
    u.rings[0].rotation.y = t*1.7; u.rings[0].rotation.x = -0.5 + Math.sin(t*2.1)*0.25;
    u.rings[1].rotation.y = -t*2.2; u.rings[1].rotation.z = 0.3 + Math.cos(t*1.9)*0.3;
    u.pool.material.opacity = 0.35 + 0.25*(0.5+0.5*Math.sin(t*5));
    const flick = Math.sin(t*23)>-0.72 ? 1 : 0.15;
    for(const em of u.eyes) if(em.isSprite) em.material.opacity=0.9*flick;
  });
}
function buildColdyFellLandmarks(def, hgt, freeAt, anim, mat, shadows, batch, put, veg){
  const {N,px,pz,tx,tz,nx,nz}=T, cx=def.coldyfell[0]*1.25, cz=def.coldyfell[1]*1.25;
  const conc=mat(0x3a3746), dark=mat(0x161420), iron=mat(0x282634), rust=mat(0x523028), wood=mat(0x463a30);
  const redMat=new THREE.MeshBasicMaterial({color:C(0xff2840)}), cyanMat=new THREE.MeshBasicMaterial({color:C(0x52e0ff)});
  const canMat=new THREE.MeshBasicMaterial({color:C(0xc82858), transparent:true, opacity:0.55});
  const signMat=new THREE.MeshBasicMaterial({map:getColdySignTex()});
  const comp=new THREE.Group(); comp.position.set(cx,hgt(cx,cz),cz); comp.rotation.y=Math.atan2(px[0]-cx,pz[0]-cz); world.add(comp);

  // 1. The Four Purgatory Towers (three standing monolithic towers + one collapsed tower in rubble)
  const beacons=[];
  const tPos=[[-22,-22,0],[22,-22,0],[-22,12,0],[22,12,1]];
  for(const [tx0,tz0,fallen] of tPos){
    const tg=new THREE.Group(); tg.position.set(tx0,0,tz0); comp.add(tg);
    if(!fallen){
      mesh(new THREE.BoxGeometry(6.8,32,6.8), conc, 0,16,0, tg);
      mesh(new THREE.BoxGeometry(7.6,1.4,7.6), dark, 0,32.2,0, tg);
      mesh(new THREE.BoxGeometry(5.2,0.5,7.0), redMat, 0,25,0, tg);
      const b=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:C(0xff2840),transparent:true,opacity:0.85,depthWrite:false,fog:false}));
      b.position.set(0,33.6,0); tg.add(b); beacons.push(b);
    } else {
      // collapsed fourth tower: broken stump + fallen upper shaft resting on rubble
      mesh(new THREE.BoxGeometry(6.8,9,6.8), conc, 0,4.5,0, tg);
      const shaft=mesh(new THREE.BoxGeometry(6.4,21,6.4), conc, 9.5,3.6,4.5, tg); shaft.rotation.set(0.18,0.42,-1.36);
      for(let r=0;r<5;r++) mesh(new THREE.DodecahedronGeometry(1.5+0.4*(r%2)), dark, 3+r*3.4,1.0,1.5+(r%3)*1.6, tg);
    }
  }

  // 2. The Warehouse (stasis canisters + control panel + COLDY FELL glitch signboard)
  const wh=new THREE.Group(); wh.position.set(0,0,-4); comp.add(wh);
  mesh(new THREE.BoxGeometry(24,10,26), iron, 0,5,0, wh);
  mesh(new THREE.BoxGeometry(24.8,0.8,26.8), dark, 0,10.2,0, wh);
  mesh(new THREE.PlaneGeometry(13.5,3.4), signMat, 0,7.8,13.08, wh);
  mesh(new THREE.BoxGeometry(9.2,5.6,1.4), dark, 0,2.8,12.5, wh);
  const canGlows=[];
  for(const sx of [-3.0,0,3.0]){
    mesh(new THREE.CylinderGeometry(0.95,0.95,4.2,12), canMat, sx,2.5,14.8, wh);
    mesh(new THREE.CylinderGeometry(0.32,0.38,2.6,8), dark, sx,2.4,14.8, wh);
    mesh(new THREE.CylinderGeometry(1.08,1.08,0.4,12), iron, sx,4.7,14.8, wh);
    const gl=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:C(0xe02858),transparent:true,opacity:0.55,depthWrite:false,fog:false}));
    gl.position.set(sx,2.6,15.1); wh.add(gl); canGlows.push({gl,ph:sx});
  }
  shadows(comp);

  // 3. Percy's Old Abandoned Station & MOTHER's Cottage perched beside the circuit
  const si=Math.floor(0.68*N), spx=px[si]+nx[si]*(FENCE+12), spz=pz[si]+nz[si]*(FENCE+12);
  if(freeAt(spx,spz,FENCE+6)){
    const stn=new THREE.Group(); stn.position.set(spx,hgt(spx,spz),spz); stn.rotation.y=Math.atan2(tx[si],tz[si]); world.add(stn);
    mesh(new THREE.BoxGeometry(5.5,0.7,18), conc, 0,0.35,0, stn);
    mesh(new THREE.BoxGeometry(4.4,3.4,10), wood, 2.2,2.4,0, stn);
    mesh(new THREE.BoxGeometry(5.2,0.4,11.2), dark, 2.2,4.3,0, stn);
    mesh(new THREE.BoxGeometry(2.6,1.2,4.2), rust, 1.5,1.0,7.2, stn);   // special coal bunker
    const lmp=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:C(0xffa43b),transparent:true,opacity:0.7,depthWrite:false,fog:false}));
    lmp.position.set(-0.5,3.8,-6.5); stn.add(lmp); beacons.push(lmp);
    shadows(stn);
  }
  const mi=Math.floor(0.32*N), mpx=px[mi]-nx[mi]*(FENCE+18), mpz=pz[mi]-nz[mi]*(FENCE+18);
  if(freeAt(mpx,mpz,FENCE+8)){
    const cot=new THREE.Group(); cot.position.set(mpx,hgt(mpx,mpz),mpz); cot.rotation.y=Math.atan2(px[mi]-mpx,pz[mi]-mpz); world.add(cot);
    mesh(new THREE.BoxGeometry(7.2,4.4,6.4), wood, 0,2.2,0, cot);
    const rg=new THREE.CylinderGeometry(0.01,1,1,4); rg.rotateY(Math.PI/4);
    const rf=mesh(rg, dark, 0,5.6,0, cot); rf.scale.set(5.8,2.6,5.2);
    mesh(new THREE.PlaneGeometry(1.5,2.6), redMat, 0,1.4,3.24, cot);
    const dg=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:C(0xff2840),transparent:true,opacity:0.75,depthWrite:false,fog:false}));
    dg.position.set(0,1.6,3.8); cot.add(dg); beacons.push(dg);
    shadows(cot);
  }

  // 4. Flickering simulation glitch monoliths along the bends
  const glB=[];
  for(const f of [0.14,0.38,0.56,0.84]){
    const i=Math.floor(f*N), sd=f<0.5?1:-1, gx=px[i]+nx[i]*sd*(FENCE+5.5), gz=pz[i]+nz[i]*sd*(FENCE+5.5);
    const mg=new THREE.Group(); mg.position.set(gx,hgt(gx,gz),gz); world.add(mg);
    mesh(new THREE.BoxGeometry(0.9,7.2,0.9), dark, 0,3.6,0, mg);
    mesh(new THREE.BoxGeometry(1.1,0.35,1.1), sd>0?redMat:cyanMat, 0,5.6,0, mg);
    mesh(new THREE.BoxGeometry(1.05,0.22,1.05), sd>0?cyanMat:redMat, 0,2.4,0, mg);
    const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:C(sd>0?0xff2840:0x52e0ff),transparent:true,opacity:0.6,depthWrite:false,fog:false}));
    sp.position.y=6.8; mg.add(sp); glB.push({mg,sp,ph:f*17});
  }

  attachOneApparition(world, anim);
  anim.push((dt,t)=>{
    beacons.forEach((b,k)=>{ const s=2.6+3.2*(0.5+0.5*Math.sin(t*4.2+k*1.7)); b.scale.set(s,s,1); });
    for(const c of canGlows){ const s=5.0+Math.sin(t*3.1+c.ph)*0.8; c.gl.scale.set(s,s*1.3,1); }
    for(const g of glB){ const s=3.6+Math.sin(t*7.5+g.ph)*0.9; g.sp.scale.set(s,s,1); g.mg.rotation.y=Math.sin(t*1.2+g.ph)*0.12; }
  });
}

function coldyFinishSound(){
  if(!coldyActive()) return false;
  if(AC){
    const t=tnow();
    // warped simulation chime + dissonant inverted #1 echo instead of victory fanfare
    bell(t,330,0.18,sfxGain,2.6); bell(t+0.14,311,0.16,sfxGain,2.4); bell(t+0.30,233,0.14,sfxGain,2.8);
    for(const f of [277,293,554]) tone(t+0.06,'sawtooth',f,0.055,0.05,0.75,1.6,filt('bandpass',1050,sfxGain,2.4),{f2:f*0.86,glide2:2.1,vib:8.4,vibDepth:0.028});
    noiseHit(t,0.16,0.04,0.5,1.6,sfxGain,{type:'bandpass',f:820,f2:2200,q:2.0});
    musicHold=t+3.2; musicMode='results'; musicStep=0;
  }
  if(coldyOne){ coldyOne.shown=true; coldyOne.rise=1; coldyOne.m.visible=true; coldyOne.m.position.y=0; }
  return true;
}
function coldyFinishCam(ox, oy){
  if(!coldyActive() || !player || !player.finished || !coldyOne || !coldyOne.shown) return false;
  if(coldyOne.rise>=1 && coldyOne.m.position.y<0) coldyOne.m.position.y=0;
  const cx=T.px[0]-T.tx[0]*11.5+ox, cz=T.pz[0]-T.tz[0]*11.5;
  camera.position.set(cx, 3.0+oy, cz);
  camera.lookAt(coldyOne.lx, 2.05, coldyOne.lz);
  return true;
}
try{ if(localStorage.getItem(COLDY_KEY)==='1') addColdyFell(false); }catch(e){}
