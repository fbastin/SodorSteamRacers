// Sodor Steam Racers · the hidden mode, Lantern Hollow: alone at night round an abandoned roundhouse, chased by an empty handcar
'use strict';
/* ---------- Lantern Hollow ----------
   Three laps of a foggy track that no menu lists. The Lamplighter, a handcar that pumps itself along under a cold green lantern, follows
   the player: it lags when close and hurries when far, faster at each lap, so a clean run keeps it off and a string of mistakes does not.
   Each lantern picked up on the way pushes it back. It is found on the home screen: seven knocks on the title (clicks, taps, or Y on a
   controller), or the word "lantern" typed on the keyboard. */
const HOLLOW_KEY='ssr_hollow_v1', TIMOTHY_KEY='ssr_timothy_v1', HOLLOW_START=45, HOLLOW_LAP=[0.80,0.86,0.92], HOLLOW_CATCH=3, HOLLOW_PUSH=12;   // distances in metres; its speed at each lap, as a share of the engine's own
const TIMOTHY_ENGINE={name:'Timothy', num:'0', badge:'0', color:0xd8dce4, type:'steam', tanks:true, scale:1.00, speed:28.8, acc:15.0, turn:1.96, line:0x1b1d22, boilerR:0.59, dipFront:true, dipBack:true, smoke:0xd8f0e8, lampPos:'footR', wheelCol:0x32353d, wheelRim:0xd8dce4, numFill:'#181920', numOut:'#d8dce4', kind:'Ghost tank 0-6-0'};
function addTimothy(save=true){
  if(!CHARS.includes(TIMOTHY_ENGINE)){
    const cur=CHARS[selChar];
    const later=[...(typeof SHED17_ENGINES!=='undefined'?SHED17_ENGINES:[]), ...(typeof COLDY_ENGINES!=='undefined'?COLDY_ENGINES:[])];
    const at=later.length ? CHARS.findIndex(e=>later.includes(e)) : -1;
    if(at>=0) CHARS.splice(at,0,TIMOTHY_ENGINE); else CHARS.push(TIMOTHY_ENGINE);
    const ni=CHARS.indexOf(cur); if(ni>=0) selChar=ni;
  }
  if(save) try{ localStorage.setItem(TIMOTHY_KEY,'1'); }catch(e){}
  if($('chars')) $('chars').classList.toggle('extra', CHARS.length>41);
  if(typeof stopGalleryJob==='function') stopGalleryJob();
  if($('tracks')&&$('tracks').children.length&&typeof buildMenu==='function') buildMenu();
}
if(typeof localStorage!=='undefined'){ try{ if(localStorage.getItem(TIMOTHY_KEY)==='1') addTimothy(false); }catch(e){} }
const hollowOn = () => mode==='hollow';
let hollow=null, hollowBack='single', hollowKnocks=[], hollowTyped='';   // hollowBack: the mode to go back to in the menu
function hollowBest(){ try{ const t=+localStorage.getItem(HOLLOW_KEY); return t>0&&isFinite(t) ? t : 0; }catch(e){ return 0; } }
function askHollow(){
  if(state!=='menu'||menuStep!=='home'||openOverlay()) return;
  hollowKnocks=[]; hollowTyped=''; const best=hollowBest();
  if(AC){ const t=tnow(); bell(t,392,0.1,sfxGain,1.6); bell(t+0.5,370,0.08,sfxGain,2.2); }
  ask('Lantern Hollow closed long ago, and its lamps went out one by one. Something still makes the rounds. Three laps: pick up the lanterns, and do not let the Lamplighter catch you. Entering also unlocks Timothy (#0)!'+(best?' Your best escape: '+fmt(best)+'.':''), 'GO IN', startHollow);
}
function startHollow(){ if(!hollowOn()) hollowBack=mode; const had=CHARS.includes(TIMOTHY_ENGINE); addTimothy(true); mode='hollow'; launchRace(); if(!had&&typeof toast==='function') toast('👻 Unlocked: <b>Timothy (#0)</b>', 3.0); }
function leaveHollow(){ if(hollowOn()) mode=hollowBack; hollow=null; }
function hollowKnock(){   // seven knocks within five seconds
  if(window.shedSuppressClick){ window.shedSuppressClick=false; return; }   // releasing a Shed 17 long-press must not count as a knock
  if(state!=='menu'||menuStep!=='home'||openOverlay()) return;
  const now=performance.now(); hollowKnocks=hollowKnocks.filter(t=>now-t<5000); hollowKnocks.push(now);
  if(hollowKnocks.length>=7) askHollow();
}
document.querySelector('#mHome h1').addEventListener('click',hollowKnock);
addEventListener('keydown',e=>{
  if(e.repeat||state!=='menu'||menuStep!=='home'||openOverlay()){ hollowTyped=''; return; }
  hollowTyped=(hollowTyped+keyLetter(e)).slice(-7); if(hollowTyped==='lantern') askHollow();
});
function buildLamplighter(){   // a flat handcar, nobody on it: a pump beam, an empty stool, and a crooked pole with its lantern hung out in front
  const g=new THREE.Group(), wood=lam(nat(0x4a4238)), iron=lam(nat(0x23282a)), pale=new THREE.MeshBasicMaterial({color:C(0xb8ffd2)});
  const box=(w,h,d,m,x,y,z,p=g)=>mesh(new THREE.BoxGeometry(w,h,d),m,x,y,z,p);
  for(let i=-3;i<=3;i++) box(0.24,0.1,2.7+0.12*(i%2),wood,i*0.27,0.72,0);
  for(const x of [-0.62,0.62]) box(0.12,0.16,2.6,iron,x,0.58,0);
  const wheels=[]; for(const x of [-0.78,0.78]) for(const z of [-0.85,0.85]){ const w=new THREE.Group(); w.position.set(x,0.36,z); g.add(w); wheels.push(w);
    mesh(new THREE.CylinderGeometry(0.36,0.36,0.1,18),iron,0,0,0,w).rotation.z=Math.PI/2; for(let k=0;k<3;k++) box(0.13,0.62,0.06,wood,0,0,0,w).rotation.x=k*Math.PI/3; }
  for(const s of [-1,1]) box(0.09,1.05,0.09,iron,s*0.2,1.22,-0.1).rotation.z=s*0.18;
  const beam=new THREE.Group(); beam.position.set(0,1.72,-0.1); g.add(beam); box(0.09,0.09,1.9,iron,0,0,0,beam); for(const z of [-0.95,0.95]) box(0.8,0.07,0.07,wood,0,0,z,beam);
  mesh(new THREE.CylinderGeometry(0.24,0.2,0.07,12),wood,0,1.2,-1.05,g); mesh(new THREE.CylinderGeometry(0.04,0.06,0.45,8),iron,0,0.96,-1.05,g);
  let y=0.75, z=1.1; for(const [len,a] of [[1.1,-0.12],[1.0,0.16],[0.7,0.75]]){ const c=mesh(new THREE.CylinderGeometry(0.045,0.055,len,8),iron,0.45,y+Math.cos(a)*len/2,z+Math.sin(a)*len/2,g); c.rotation.x=a; y+=Math.cos(a)*len; z+=Math.sin(a)*len; }
  const lamp=new THREE.Group(); lamp.position.set(0.45,y,z); g.add(lamp);
  box(0.02,0.24,0.02,iron,0,-0.12,0,lamp); mesh(new THREE.ConeGeometry(0.24,0.2,6),iron,0,-0.32,0,lamp); mesh(new THREE.CylinderGeometry(0.15,0.12,0.34,6),pale,0,-0.58,0,lamp); mesh(new THREE.CylinderGeometry(0.17,0.17,0.06,6),iron,0,-0.78,0,lamp);
  const glow=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:C(0x58e89a),transparent:true,opacity:0.75,depthWrite:false,fog:false})); glow.position.y=-0.58; lamp.add(glow);
  const pool=mesh(new THREE.CircleGeometry(7,24), new THREE.MeshBasicMaterial({map:glowTex,color:C(0x58e89a),transparent:true,opacity:0.32,depthWrite:false}),0,0.085,1.5,g); pool.rotation.x=-Math.PI/2;
  g.userData={wheels,beam,lamp,glow}; return g;
}
function setupHollow(){   // called as a race starts, once the player's engine is on the track
  hollow=null; if(!hollowOn()) return;
  const m=buildLamplighter(); dyn.add(m);
  hollow={m, p:prog(player)-HOLLOW_START/T.spacing, gap:HOLLOW_START, speed:0, beat:0, a:0, caught:false, lamps:[], best:hollowBest(), fog:T.def.fog[1]};
  const iron=lam(nat(0x3a3026)), warm=new THREE.MeshBasicMaterial({color:C(0xffd98a)});
  for(let i=0;i<6;i++){ const at=trackPoint(Math.floor((0.1+i*0.15)*T.N),[-3.6,2.8,0,3.8,-2.4,1.2][i],{}), g=new THREE.Group(); g.position.set(at.x,1.1,at.z); dyn.add(g);
    mesh(new THREE.CylinderGeometry(0.3,0.26,0.66,8),warm,0,0,0,g); mesh(new THREE.ConeGeometry(0.44,0.34,8),iron,0,0.5,0,g); mesh(new THREE.CylinderGeometry(0.36,0.36,0.1,8),iron,0,-0.38,0,g); mesh(new THREE.TorusGeometry(0.2,0.03,6,16),iron,0,0.78,0,g);
    const s=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:C(0xffb84a),transparent:true,opacity:0.6,depthWrite:false,fog:false})); s.scale.set(4,4,1); g.add(s);
    hollow.lamps.push({g,x:at.x,z:at.z,t:0}); }
  placeLamplighter(0);
}
function placeLamplighter(dt){
  const h=hollow, i=Math.floor(h.p), f=h.p-i, a=trackPoint(i,0,{}), b=trackPoint(i+1,0,{}), u=h.m.userData;
  h.m.position.set(a.x+(b.x-a.x)*f,0,a.z+(b.z-a.z)*f); h.m.rotation.y=Math.atan2(b.x-a.x,b.z-a.z);
  h.a+=h.speed*dt; for(const w of u.wheels) w.rotation.x=h.a/0.36;
  u.beam.rotation.x=Math.sin(h.a*0.35)*0.32; u.lamp.rotation.x=Math.sin(h.a*0.22)*0.2; const s=3.4+Math.sin(raceTime*9)*0.25+Math.sin(raceTime*23)*0.15; u.glow.scale.set(s,s,1);
}
function updateHollow(dt){
  const h=hollow; if(!h) return;
  for(const l of h.lamps){ l.g.rotation.y+=dt*1.2; l.g.position.y=1.1+Math.sin(raceTime*2.2+l.x)*0.14; if(l.t>0){ l.t-=dt; if(l.t<=0) l.g.visible=true; } }
  if(countdown<=0&&!h.caught){
    h.gap=(prog(player)-h.p)*T.spacing;
    const want=player.finished ? 0 : player.c.speed*HOLLOW_LAP[clamp(player.lap,1,LAPS)-1]*DIFFS[diff].f*clamp(0.65+h.gap/110,0.65,1.2);   // out of the hollow, it stops and watches
    h.speed+=clamp(want-h.speed,-18*dt,9*dt); h.p+=h.speed*dt/T.spacing;
    if(!player.finished){
      for(const l of h.lamps) if(l.t<=0&&(l.x-player.x)**2+(l.z-player.z)**2<5){ l.t=9; l.g.visible=false; h.p-=HOLLOW_PUSH/T.spacing; player.boost=Math.max(player.boost,0.5); sfx.pickup(); toast('🏮 He falls back',1.1); break; }
      h.gap=(prog(player)-h.p)*T.spacing;
      if(AC&&h.gap<30){ h.beat-=dt; if(h.beat<=0){ h.beat=0.45+h.gap*0.025; const v=0.34-h.gap*0.008; thump(tnow(),v,sfxGain,62,0.18); thump(tnow()+0.17,v*0.7,sfxGain,52,0.2); } }   // a heartbeat, quicker as it closes in
      if(h.gap<HOLLOW_CATCH) hollowCaught();
    }
  }
  placeLamplighter(dt);
  if(scene.fog){ const far=T.def.fog[1], to=h.caught?26:far*(0.5+0.5*clamp(h.gap/40,0,1)); h.fog+=(to-h.fog)*Math.min(1,dt*(h.caught?3:1.2)); scene.fog.far=h.fog; }   // the fog closes in with it
}
function hollowCaught(){
  const h=hollow; h.caught=true; h.gap=0; h.speed=0;
  player.finished=true; player.finishTime=raceTime; player.ai=true; player.skill=0.12; player.boost=0; finishDelay=2.6; shakeT=0.3;
  flashT=0; $('msg').textContent='LIGHTS OUT'; setH('warn','');
  if(AC){ const t=tnow(); bell(t,196,0.16,sfxGain,3); bell(t+0.7,185,0.12,sfxGain,3); noiseHit(t,0.12,0.02,0.2,1.4,sfxGain,{type:'lowpass',f:700,f2:90}); }
}
function hollowInfo(){
  const h=hollow; if(!h) return '';
  return '<br>🏮 '+(h.caught?'Caught':countdown>0?'Something stirs behind you':player.finished?'You are out':'The Lamplighter: '+Math.max(0,Math.round(h.gap))+' m behind')+(h.best?'<br>Best escape '+fmt(h.best):'');
}
function hollowResults(){   // title, page and button for showResults
  const h=hollow, t=player.finishTime, first=!h.caught&&(!h.best||t<h.best);
  if(first){ try{ localStorage.setItem(HOLLOW_KEY,String(t)); }catch(e){} }
  return h.caught ? {title:'THE LIGHTS WENT OUT', btn:'TRY AGAIN', html:'<h3>The Lamplighter caught '+player.c.name+' on lap '+clamp(player.lap,1,LAPS)+' of '+LAPS+', after '+fmt(t)+'</h3><h2>He slows when he is close: stay on the rails, and pick up the lanterns.</h2>'}
    : {title:'YOU GOT AWAY 🏮', btn:'GO BACK IN', html:'<h3>'+HOLLOW.name+' · '+player.c.name+' · '+fmt(t)+(first?' · Best escape!':' · Best escape '+fmt(h.best))+'</h3><h2>Behind you, one lamp is still burning.</h2>'};
}
