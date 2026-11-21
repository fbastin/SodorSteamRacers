// Sodor Steam Racers · input: keyboard, controller and touch
'use strict';
/* ---------- input: keyboard, controller and touch ---------- */
const input = {steer:0, gas:0, brake:0, drift:false, look:false};
const touch = {left:false, right:false, drift:false, brake:false};
let touchMode = false, padPrev = [];
const OVERLAYS = ['hof','opts','howto','gallery'];
const openOverlay = () => OVERLAYS.find(id=>$(id).style.display==='flex');
function getPad(){
  if(typeof navigator==='undefined'||!navigator.getGamepads) return null;
  const ps=navigator.getGamepads()||[]; for(const p of ps) if(p&&p.connected!==false&&p.buttons&&p.axes) return p;
  return null;
}
const padVal = (gp,i) => { const b=gp.buttons[i]; return b ? (typeof b==='object' ? Math.max(b.value||0, b.pressed?1:0) : +b) : 0; };
function readInput(){
  let s=(keys.ArrowLeft||keys.KeyA?1:0)-(keys.ArrowRight||keys.KeyD?1:0), g=keys.ArrowUp||keys.KeyW?1:0, b=keys.ArrowDown||keys.KeyS?1:0;
  let d=!!(keys.ShiftLeft||keys.ShiftRight), lk=!!keys.KeyC;
  if(touchMode){ if(touch.left) s+=1; if(touch.right) s-=1; if(touch.drift) d=true; if(touch.brake) b=1; else g=1; }   // touch: accelerates on its own
  const gp=getPad();
  if(gp){ const ax=gp.axes[0]||0;
    if(Math.abs(ax)>0.15) s-=Math.sign(ax)*(Math.abs(ax)-0.15)/0.85;   // analogue steering with a dead zone
    if(padVal(gp,14)>0.5) s+=1; if(padVal(gp,15)>0.5) s-=1;
    if(padVal(gp,7)>0.15||padVal(gp,0)>0.5) g=1;
    if(padVal(gp,6)>0.3||padVal(gp,1)>0.5) b=1;
    if(padVal(gp,4)>0.5||padVal(gp,5)>0.5) d=true;
    if(padVal(gp,3)>0.5) lk=true; }
  input.steer=clamp(s,-1,1); input.gas=g; input.brake=b; input.drift=d; input.look=lk;
}
function pollPad(){   // controller buttons that act once per press (menus, items, pause)
  const gp=getPad(); if(!gp){ padPrev=[]; return; }
  const b=gp.buttons.map((_,i)=>padVal(gp,i)>0.5), ed=i=>b[i]&&!padPrev[i];
  const ax=gp.axes[0]||0, ay=gp.axes[1]||0, pax=padPrev.ax||0, pay=padPrev.ay||0;
  const left=ed(14)||(ax<-0.6&&pax>=-0.6), right=ed(15)||(ax>0.6&&pax<=0.6), up=ed(12)||(ay<-0.6&&pay>=-0.6), down=ed(13)||(ay>0.6&&pay<=0.6);
  if(b.some(Boolean)){ touchMode=false; initAudio(); }
  const ov=openOverlay();
  if(ov){ if(ed(0)||ed(1)||ed(9)) $(ov).style.display='none'; }
  else if(state==='menu'){
    if(left) menuNav(-1,0); if(right) menuNav(1,0); if(up) menuNav(0,-1); if(down) menuNav(0,1);
    if(ed(0)||ed(9)) menuConfirm(); else if(ed(1)) menuBack(); else if(ed(2)&&menuStep==='home') continueSaved();
  } else if(state==='race'){
    if($('results').style.display==='flex'){ if(ed(0)||ed(9)) nextAction(); else if(ed(1)) toMenu(); }
    else if(paused){ if(ed(0)||ed(9)) setPaused(false); else if(ed(3)){ setPaused(false); launchRace(); } else if(ed(8)) toMenu(); }
    else { if(ed(9)) setPaused(true); if(ed(2)) playerItem(); if(ed(8)) playerReset(); if(ed(10)||ed(11)||ed(12)) playerWhistle(); }
  }
  padPrev=b; padPrev.ax=ax; padPrev.ay=ay;
}
function playerItem(){ if(state==='race'&&countdown<=0&&!paused&&player&&!player.finished&&player.spin<=0) useItem(player); }
function playerReset(){ if(state==='race'&&countdown<=0&&!paused&&player&&!player.finished&&player.spin<=0){ resetKart(player); sfx.reset(); } }
function showMenuTrack(){ const ti=menuTrack(); if(!T||T.def!==TRACKS[ti]){ buildWorld(ti); previewEngine=null; showPreview(); } }
/* the menu screens: home (mode and saved games), engine, then track or cup */
let menuStep='home';
const STEP_IDS={home:'mHome', engine:'mEngine', track:'mTrack'};
function setStep(st){
  menuStep=st; showMenuTrack();
  if(document.activeElement&&document.activeElement.blur) document.activeElement.blur();
  if(window.refreshMenu) refreshMenu(); $('menu').scrollTop=0;
}
function menuNav(dx,dy){
  const d=dx||dy, wrap=(v,n)=>(v%n+n)%n;
  if(!d) return;
  if(menuStep==='home'){ mode=MODES[wrap(MODES.findIndex(m=>m.id===mode)+d,MODES.length)].id; sfx.click(); showMenuTrack(); }
  else if(menuStep==='engine'){ selChar=wrap(selChar+d,CHARS.length); showPreview(); sfx.select(CHARS[selChar]); }
  else if(mode==='cup'){ selCup=wrap(selCup+d,CUPS.length); sfx.click(); showMenuTrack(); }
  else if(mode!=='season'){ selTrack=wrap(selTrack+(dx||dy*8),TRACKS.length); sfx.click(); showMenuTrack(); }   // the track cards are in rows of eight
  if(window.refreshMenu) refreshMenu();
}
function menuConfirm(){ if(menuStep==='track') beginFromMenu(); else { sfx.click(); setStep(menuStep==='home'?'engine':'track'); } }
function menuBack(){ if(menuStep!=='home'){ sfx.click(); setStep(menuStep==='track'?'engine':'home'); } }
function continueSaved(){ const k=mode==='cup'&&loadSeason('cup')?'cup':loadSeason('season')?'season':loadSeason('cup')?'cup':null; if(k) continueSeason(k); }
function setPaused(v){
  if(v&&(state!=='race'||$('results').style.display==='flex'||(player&&player.finished))) return;
  paused=!!v; $('pause').style.display=paused?'flex':'none';
  if(paused){ $('pNote').textContent = champ() ? 'Quitting keeps your '+(mode==='cup'?'cup':'season')+' saved at the start of this race.' : ''; syncClouds(); }
  syncMusicGain(); engineSoundUpdate();
}

