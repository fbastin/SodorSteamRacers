// Sodor Steam Racers · hidden track: Shed 17 (Sodor Bio-Research), unlocked on the menu by typing "shed17"
'use strict';
/* ---------- Shed 17 ----------
   A hidden circuit set around the Shed 17 bio-research compound: dark rain-lashed yards, glowing bio-fusion vats,
   cooling towers, overhead pipe gantries and scrapped engine shells. Unlike Lantern Hollow (a standalone mode),
   typing "shed17" in the menu unseals Shed 17 and adds it directly to TRACKS so it can be raced in Single Race,
   Time Trial (with ghosts and Hall of Fame records) and Season. Typing "shed17" again seals it back up. */
const SHED17_KEY='ssr_shed17_v1';
const SHED17={
  id:'shed17', name:'Shed 17',
  track:{
    name:'Shed 17', sky:0x16241f, top:0x050a08, ground:0x2f362c, hill:0x232922, tree:0x1d261e, rocks:0.25,
    mount:0x2a332e, dust:0x464d42, verge:0x343830, blobA:0x263224, blobB:0x303c28, pines:0.7, trees:180,
    night:true, dark:true, fog:[22,220], cloud:0.14, fall:'rain', bare:true, noCottages:true, shed17:[0,-18],
    amb:{rain:0.9, thunder:0.8, clank:1.2, hiss:1.4, wind:0.04, gust:1},
    style:{step:0.102, swing:0, lead:'organ', bass:'dist', drums:'motor', arp:'chip', chord:'power', pad:true, gain:1.05},
    key:-4,
    pts:[[-45,-105],[45,-105],[100,-95],[130,-55],[120,-10],[75,5],[70,45],[115,75],[115,115],[60,122],
      [15,100],[-10,60],[-40,65],[-65,112],[-115,105],[-135,60],[-110,18],[-72,0],[-112,-35],[-125,-80],[-90,-105]],
  }
};
let shedTyped='';
const shed17Unlocked = () => TRACKS.includes(SHED17.track);
function syncSeasonMode(){
  const m=MODES.find(x=>x.id==='season'); if(!m) return;
  m.tag='The championship over all '+TRACKS.length+' tracks';
  m.desc='A championship over all '+TRACKS.length+' tracks, saved automatically after every race so you can continue another day. Points each race: 10 · 8 · 6 · 5 · 4 · 3 · 2 · 1.';
}
function addShed17(save=true){
  if(!shed17Unlocked()) TRACKS.push(SHED17.track);
  syncSeasonMode();
  if(save) try{ localStorage.setItem(SHED17_KEY,'1'); }catch(e){}
  if($('tracks')&&$('tracks').children.length){
    selTrack=TRACKS.indexOf(SHED17.track);
    buildMenu();
    if(state==='menu') showMenuTrack();
  }
}
function removeShed17(){
  const i=TRACKS.indexOf(SHED17.track); if(i>=0) TRACKS.splice(i,1);
  try{ localStorage.removeItem(SHED17_KEY); }catch(e){}
  if(selTrack>=TRACKS.length) selTrack=TRACKS.length-1;
  if(curTrack>=TRACKS.length) curTrack=TRACKS.length-1;
  syncSeasonMode();
  if($('tracks')&&$('tracks').children.length){
    buildMenu();
    if(state==='menu') showMenuTrack();
  }
}
function askShed17(){
  if(state!=='menu'||openOverlay()) return;
  shedTyped='';
  if(AC){ const t=tnow(); clang(t,240,0.08,sfxGain,1.1); bell(t+0.15,311,0.08,sfxGain,1.6); }
  if(!shed17Unlocked()) ask('Shed 17 was struck from the Sodor railway maps after the bio-fusion incidents. Unseal the compound and add Shed 17 to the track list?','ADD SHED 17',()=>{ addShed17(true); if(AC) sfx.pickup(); });
  else ask('Shed 17 is already in the track list. Seal the compound and hide it again?','HIDE SHED 17',()=>{ removeShed17(); if(AC) sfx.click(); });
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
try{ if(localStorage.getItem(SHED17_KEY)==='1') addShed17(false); }catch(e){}
