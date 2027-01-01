// Sodor Steam Racers · input: keyboard, controller and touch
'use strict';
/* ---------- input: keyboard, controller and touch ---------- */
const input = {steer:0, gas:0, brake:0, drift:false, look:false};
const touch = {left:false, right:false, drift:false, brake:false}, touchHeld = new Map(), steerHeld = new Map();   // touchHeld: the button each finger holds; steerHeld: the side each steering finger is on (menu.js)
const stick = {x:0, y:0}, stickHeld = new Map();   // the joystick (menu.js): how far its disc is pushed, right and up, -1 to 1; stickHeld: where each finger on it is
let touchMode = false, padInUse = false, padPrev = [];   // padInUse: the controller was the last thing used, not the keyboard nor a touch
const stickOn = () => settings.steer==='stick';   // Steering on Joystick (Options, Touch controls)
const autoGas = () => touchMode && !stickOn();   // a touch screen accelerates by itself, but with the joystick, which has its own gas
const OVERLAYS = ['ask','tctl','galView','hof','ach','juke','opts','howto','gallery'];   // a question first; 360° viewer before gallery so Esc closes the viewer first
const openOverlay = () => OVERLAYS.find(id=>$(id).style.display==='flex');
function getPad(){
  if(typeof navigator==='undefined'||!navigator.getGamepads) return null;
  const ps=navigator.getGamepads()||[]; for(const p of ps) if(p&&p.connected!==false&&p.buttons&&p.axes) return p;
  return null;
}
const padVal = (gp,i) => { const b=gp.buttons[i]; return b ? (typeof b==='object' ? Math.max(b.value||0, b.pressed?1:0) : +b) : 0; };
function readInput(){
  let s=(keys.ArrowLeft||keys.KeyA?1:0)-(keys.ArrowRight||keys.KeyD?1:0), g=keys.ArrowUp||keys.KeyW?1:0, b=keys.ArrowDown||keys.KeyS?1:0;
  let d=!!(keys.ShiftLeft||keys.ShiftRight), lk=!!keys.look;
  if(touchMode){ if(touch.drift) d=true;
    if(stickOn()){ s-=stick.x; if(stick.y>0) g=Math.max(g,stick.y); else b=Math.max(b,-stick.y); if(touch.brake){ b=1; g=0; } }   // the joystick: the gas or the brake as far as it is pushed; BRAKE wins
    else { if(touch.left) s+=1; if(touch.right) s-=1; if(touch.brake) b=1; else g=1; } }   // ◀ ▶ or the screen's sides: accelerates on its own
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
  const arrows=()=>{ if(left) navMove(-1,0); if(right) navMove(1,0); if(up) navMove(0,-1); if(down) navMove(0,1); };
  if(b.some(Boolean)){ touchMode=false; padInUse=true; initAudio(); syncSoundHint(); }
  if(openOverlay()){ arrows(); if(ed(0)) navEnter(); else if(ed(1)||ed(9)) closeOverlay(); }   // A presses what the cursor is on, B or Start close the page
  else if(state==='menu'){
    arrows();
    if(ed(0)) navEnter(); else if(ed(9)) menuConfirm(); else if(ed(1)) menuBack(); else if(ed(2)&&menuStep==='home') continueSaved(); else if(ed(3)) hollowKnock();
  } else if(state==='race'){
    if($('results').style.display==='flex'){ if(ed(0)||ed(9)) nextAction(); else if(ed(1)) toMenu(); }
    else if(paused){ arrows(); if(ed(0)) navEnter(); else if(ed(9)) setPaused(false); else if(ed(3)){ setPaused(false); launchRace(); } else if(ed(8)) toMenu(); }
    else { if(ed(9)) setPaused(true); if(ed(2)) playerItem(); if(ed(8)) playerReset(); if(ed(10)||ed(11)||ed(12)) playerWhistle(); }
  }
  padPrev=b; padPrev.ax=ax; padPrev.ay=ay;
}
function playerItem(){ if(state==='race'&&countdown<=0&&!paused&&player&&!player.finished&&player.spin<=0) useItem(player); }
function playerReset(){ if(state==='race'&&countdown<=0&&!paused&&player&&!player.finished&&player.spin<=0){ resetKart(player); sfx.reset(); } }
let menuTrackTimer=0;
function showMenuTrack(){   // the scenery behind the menu follows the chosen track or cup once the choice rests: building it takes a moment
                            // (most of a second on a phone), so the menu answers first, and running through the tracks builds only the last
  clearTimeout(menuTrackTimer);
  menuTrackTimer=setTimeout(()=>{ const ti=menuTrack(), wantW=mode==='single'?settings.weather:'', wantM=mode==='single'&&!!settings.mirror;
    if(state==='menu'&&(!T||(T.baseDef||T.def)!==TRACKS[ti]||T.weather!==wantW||!!T.mirror!==wantM)){ buildWorld(ti); previewEngine=null; showPreview(); } },250);
}
/* the menu screens: home (mode and saved games), engine, then track or cup */
let menuStep='home';
const STEP_IDS={home:'mHome', engine:'mEngine', track:'mTrack'};
function setStep(st){
  menuStep=st; showMenuTrack();
  if(document.activeElement&&document.activeElement.blur) document.activeElement.blur();
  if(window.refreshMenu) refreshMenu(); $('menu').scrollTop=0;
}
function lineStep(els,i,dy,wrap){   // the item on the row above or below item i (dy -1 or 1), the nearest across. Past the first or last row:
                                    // -1, or with wrap the row at the other end (and with every item on one row, the next item)
  const b=els.map(e=>e.getBoundingClientRect()), mid=q=>q.left+q.width/2, rows=[];
  b.map((q,k)=>k).sort((p,q)=>b[p].top-b[q].top).forEach(k=>{   // items that overlap from top to bottom share a row
    const r=rows[rows.length-1];
    if(r&&b[k].top<r.bottom-2){ r.ks.push(k); r.bottom=Math.max(r.bottom,b[k].bottom); } else rows.push({ks:[k], bottom:b[k].bottom});
  });
  if(rows.length<2) return wrap ? (i+dy+els.length)%els.length : -1;
  let t=rows.findIndex(r=>r.ks.includes(i))+dy;
  if(t<0||t>=rows.length){ if(!wrap) return -1; t=(t+rows.length)%rows.length; }
  return rows[t].ks.reduce((best,k)=>Math.abs(mid(b[k])-mid(b[i]))<Math.abs(mid(b[best])-mid(b[i]))?k:best);
}
function menuNav(dx,dy,stop){   // arrows and controller on the menu's cards: left and right go card by card, up and down go row by row, however
                                // many cards fit in a row. Past the first or last row they go round, or with stop do nothing and return false
  const d=dx||dy, wrap=(v,n)=>(v%n+n)%n, cards=sel=>[...document.querySelectorAll(sel)];
  if(!d) return true;
  if(menuStep==='home'){ const i=MODES.findIndex(m=>m.id===mode)+d; if(stop&&dy&&(i<0||i>=MODES.length)) return false;
    mode=MODES[wrap(i,MODES.length)].id; sfx.click(); showMenuTrack(); }
  else if(menuStep==='engine'){
    const cs=cards('#chars .card:not([hidden])'), at=Math.max(0,cs.findIndex(e=>+e.dataset.i===selChar));
    const to=dy?lineStep(cs,at,dy,true):wrap(at+dx,cs.length);
    selChar=+cs[to].dataset.i; showPreview(); sfx.select(CHARS[selChar]);
  }
  else if(mode==='cup'){ const j=dy?lineStep(cards('#cups .ccard'),selCup,dy,!stop):wrap(selCup+dx,CUPS.length); if(j<0) return false; selCup=j; sfx.click(); showMenuTrack(); }
  else if(mode!=='season'&&mode!=='arcade'){ const j=dy?lineStep(cards('#tracks .trk'),selTrack,dy,!stop):wrap(selTrack+dx,TRACKS.length); if(j<0) return false; selTrack=j; sfx.click(); showMenuTrack(); }
  else return false;
  if(window.refreshMenu) refreshMenu();
  return true;
}
function menuConfirm(){ if(menuStep==='track') beginFromMenu(); else { sfx.click(); setStep(menuStep==='home'?'engine':'track'); } }
function menuBack(){ if(menuStep!=='home'){ sfx.click(); setStep(menuStep==='track'?'engine':'home'); } }
function continueSaved(){ const k=mode==='cup'&&loadSeason('cup')?'cup':loadSeason('season')?'season':loadSeason('cup')?'cup':null; if(k) continueSeason(k); }
/* The keyboard and the controller go through the screen line by line: the menu's cards, then the difficulty and the buttons below them,
   or the lines of a page over the menu and of the pause page. On a line of choices (an option, the difficulty, a Hall of Fame track)
   left and right choose at once, as on the menu's cards; on buttons they only move the cursor, and Enter or A presses. The cursor is
   a white ring while the keyboard or a controller is in use, until the next click or touch. */
const PAGE_LINES = {opts:'#optList .row, #optList input, #optList > .opt > button, #optsClose', tctl:'#tctlList .row, #tctlClose', hof:'#hofKinds, #hofTracks, #hofClose',
  ach:'#achClose', juke:'#jukeMode, #jukeList, #jukeClose',
  gallery:'#galTop, #galGrid, #galClose', galView:'#gvPrev, #gvSpin, #gvNext, #gvWhistle, #gvPick, #gvClose', howto:'#howClose', ask:'#ask .btns'};
// the cursor in the menu or on the pause page, in a page over the menu, in the touch controls (over the options, which keep theirs), and on a question
const nav = {menu:{at:'', row:0, col:0}, page:{at:'', row:0, col:0}, sub:{at:'', row:0, col:0}, ask:{at:'', row:0, col:0}};
const shownEl = e => !!e && e.getClientRects().length>0;
function navLines(){   // the lines of the screen shown, top to bottom. main: the menu's cards; pick: choices; slider; keys: buttons
  const all=sel=>[...document.querySelectorAll(sel)].filter(shownEl), ov=openOverlay();
  if(ov) return all(PAGE_LINES[ov]).map(el=>el.tagName==='BUTTON'?{kind:'keys', items:[el]} : el.tagName==='INPUT'?{kind:'slider', items:[el]}
    : el.id==='galGrid'?{kind:'keys', items:all('#galGrid .gbtn')} : el.id==='jukeList'?{kind:'keys', items:all('#jukeList button')} : (el.id==='recBtns'||el.classList.contains('btns'))?{kind:'keys', items:[...el.children].filter(shownEl)} : {kind:'pick', items:[...el.children]});
  if(state==='race') return paused&&$('results').style.display!=='flex' ? [{kind:'keys', items:all('#pause .btns button')}] : [];
  if(state!=='menu') return [];
  if(menuStep==='home') return [{kind:'main'}, ...all('#resumes button').map(b=>({kind:'keys', items:[b]})), {kind:'keys', items:all('#mHome .btns button')}];
  if(menuStep==='track') return [...((mode==='season'||mode==='arcade')?[]:[{kind:'main'}]), ...(shownEl($('raceOpts'))?[{kind:'pick', items:[...$('diffs').children]},...(mode==='arcade'?[]:[{kind:'step', items:[$('lapsOpt')]},{kind:'step', items:[$('rivalsOpt')]},{kind:'pick', items:[...$('itemsPick').children]}]),...(shownEl($('mirrorOpt'))?[{kind:'pick', items:[...$('mirrorPick').children]}]:[]),...(shownEl($('weatherOpt'))?[{kind:'step', items:[$('weatherOpt')]}]:[])]:[])];
  return [{kind:'main'}];
}
function navState(lines){   // the cursor of the screen shown, back on its first line when the screen has changed
  const ov=openOverlay(), s=ov==='ask'?nav.ask:ov==='tctl'?nav.sub:ov?nav.page:nav.menu, at=ov||(state==='menu'?menuStep:paused?'pause':'');
  if(!ov) nav.page.at='';   // no page open: the next one opens on its first line, however this one was closed (its own CLOSE button too)
  if(ov!=='ask') nav.ask.at='';   // a question has its own cursor, on CANCEL each time, and the page below keeps its own
  if(ov!=='tctl') nav.sub.at='';   // so do the touch controls, on their first line each time
  if(s.at!==at){ s.at=at; s.row=0; s.col=0; }
  if(s.row>=lines.length) s.row=0;
  return s;
}
function navItem(line,s){   // the element the cursor is on
  if(!line) return null;
  if(line.kind==='main') return [...document.querySelectorAll('#modes .sel, #chars .sel, #tracks .sel, #cups .sel')].find(shownEl)||null;
  if(line.kind==='pick') return line.items.find(e=>e.classList.contains('sel'))||line.items[0];
  return line.items[Math.min(s.col,line.items.length-1)];
}
function navMove(dx,dy){
  if(document.activeElement&&document.activeElement.tagName==='BUTTON') document.activeElement.blur();
  const lines=navLines(), s=navState(lines), line=lines[s.row]; if(!line) return;
  document.body.classList.add('kbd');
  const n=line.items?line.items.length:0, wrap=(v,m)=>(v%m+m)%m, at=line.items?line.items.indexOf(navItem(line,s)):0;
  if(dx){
    if(line.kind==='main') menuNav(dx,0);
    else if(line.kind==='pick') line.items[wrap(at+dx,n)].click();
    else if(line.kind==='step'){ const b=line.items[0].querySelector(dx>0?'.inc':'.dec'); if(b&&!b.disabled) b.click(); }
    else if(line.kind==='slider'){ const el=line.items[0]; el.value=+el.value+dx*10; el.dispatchEvent(new Event('input')); el.dispatchEvent(new Event('change')); }
    else if(n>1){ s.col=wrap(at+dx,n); sfx.click(); }
  } else {
    let j=-1;   // first to the next row of a line that takes several rows on the screen, then to the next line
    if(line.kind==='main') j=menuNav(0,dy,lines.length>1)?0:-1;
    else if(n>1&&line.kind!=='slider'){ j=lineStep(line.items,at,dy,false); if(j>=0){ if(line.kind==='pick') line.items[j].click(); else { s.col=j; sfx.click(); } } }
    if(j<0&&lines.length>1){ const from=navItem(line,s); s.row=wrap(s.row+dy,lines.length); s.col=navArrive(lines[s.row],dy,from); sfx.click(); }
    else if(j<0&&openOverlay()){ const p=$(openOverlay()); p.scrollTop+=dy*Math.round(p.clientHeight/2); navShow(false); return; }   // a page with nothing else to go to: up and down scroll it
  }
  navShow(true);
}
function navArrive(line,dy,from){   // arriving on a line of buttons from above or below: the button nearest across, on its first or last row
  if(line.kind!=='keys'||line.items.length<2) return 0;
  const b=line.items.map(e=>e.getBoundingClientRect()), mid=q=>q.left+q.width/2, x=from?mid(from.getBoundingClientRect()):0;
  const edge=dy>0?Math.min(...b.map(q=>q.top)):Math.max(...b.map(q=>q.top));
  let best=-1; b.forEach((q,k)=>{ if(Math.abs(q.top-edge)<q.height/2&&(best<0||Math.abs(mid(q)-x)<Math.abs(mid(b[best])-x))) best=k; });
  return Math.max(best,0);
}
function navEnter(){   // Enter or A: press the button the cursor is on; on the menu's cards or a line of choices, go on, or close the page
  const lines=navLines(), s=navState(lines), line=lines[s.row];
  document.body.classList.add('kbd');
  if(line&&line.kind==='keys') navItem(line,s).click();
  else if(openOverlay()) closeOverlay();
  else if(state==='menu') menuConfirm();
  navShow(false);
}
function closeOverlay(){ const ov=openOverlay(); if(ov==='ask') answerAsk(false); else if(ov){ if(ov==='tctl') closeTouchCtl(); else if(ov==='galView'&&typeof closeGalView==='function') closeGalView(); else { if(ov==='juke'&&typeof stopJukebox==='function') stopJukebox(); if(ov==='gallery'&&typeof stopGalleryJob==='function') stopGalleryJob(); $(ov).style.display='none'; } navShow(false); } }   // closing a question answers no
function navShow(scroll){   // the ring on the element the cursor is on (on the menu's cards, the chosen card already shows it)
  document.querySelectorAll('.cur').forEach(e=>e.classList.remove('cur'));
  const lines=navLines(), s=navState(lines), line=lines[s.row];
  if(!line||line.kind==='main') return;
  const el=navItem(line,s); if(!el) return;
  el.classList.add('cur'); if(scroll&&el.scrollIntoView) el.scrollIntoView({block:'nearest'});
}
function navReset(){ document.body.classList.remove('kbd'); for(const s of [nav.menu,nav.page,nav.sub,nav.ask]){ s.row=0; s.col=0; } }   // a click or a touch: no ring, and the keys start again from the top
function setPaused(v,why){   // why: a line under PAUSED when the game pauses by itself
  if(v&&(state!=='race'||$('results').style.display==='flex'||(player&&player.finished))) return;
  paused=!!v; $('pause').style.display=paused?'flex':'none';
  if(paused){ $('pWhy').textContent = why||''; $('pNote').textContent = champ() ? 'Quitting keeps your '+(mode==='cup'?'cup':'season')+' saved at the start of this race.' : ''; syncClouds(); }
  syncMusicGain(); engineSoundUpdate(); navShow(false);
}

