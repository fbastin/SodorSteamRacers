// Sodor Steam Racers · game state: seasons and cups and their saves, starting a race, Hall of Fame
'use strict';
/* ---------- game state ---------- */
let state='menu', selChar=0, selTrack=0, selCup=0, mode='single', diff=1, season=null, paused=false, curTrack=0, raceLaps=LAPS, raceItems=true, raceMirror=false, raceWeather='';
const champ = () => mode==='season'||mode==='cup';   // races that score points: a season or a cup
const arcadeMode = () => mode==='arcade';   // knockout elimination ladder
const arcadeRun = () => !!(season && season.kind==='arcade');
const solo = () => mode==='trial'||mode==='hollow';   // alone on the track, without items: a time trial or the hidden mode (hollow.js)
const menuTrack = () => mode==='cup' ? CUPS[selCup].tracks[0] : selTrack;   // the track shown behind the menu
const raceRivalCount = () => clamp(settings.rivals, champ()?1:0, CHARS.length-1);   // cups and seasons keep at least 1 rival
let karts=[], player=null, boxes=[], slicks=[], trucks=[], rings=[], finishOrder=[];
let raceTime=0, countdown=0, lastCount=0, finishDelay=0, dyn=null, previewEngine=null, camH=0, lapStart=0, lastLap=0, bestLap=0, flashT=0;
const keys={};
let pads=[], signals=[], ghost=null, ghostRec=null, ghostMesh=null, startPress=-1, startArm=false, shakeT=0, posPopT=0, lastRank=0, splitT=0, warnT=0, wrongT=0, stats=null;
const smoke=[]; let smokeI=0;
const shuffle = a => { for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; };
const rivals = (n=settings.rivals) => shuffle(CHARS.map((_,i)=>i).filter(i=>i!==selChar)).slice(0, clamp(n,0,CHARS.length-1));
const aiSkill = (g,n=8) => 0.93 + 0.084*(n>1?1-g/(n-1):0.5) + rand(0,0.02);

const blobShadowGeo = new THREE.PlaneGeometry(2,2).rotateX(-Math.PI/2);
const blobShadowMat = new THREE.MeshBasicMaterial({map:blobShadowTex, transparent:true, depthWrite:false});
function attachBlobShadow(m, c){
  const bs=new THREE.Mesh(blobShadowGeo, blobShadowMat);
  bs.scale.set(1.18*c.scale, 1, m.userData.len*0.56); bs.position.y=0.06;
  bs.visible=!renderer.shadowMap.enabled; m.add(bs); return bs;
}
function makeKart(ci, grid, isAI, skill, total=8){
  const c=CHARS[ci], m=buildEngine(c); dyn.add(m); if(headlightStrength(T.def)) addHeadlight(m, headlightStrength(T.def));
  const step=total>8?4:5, row=Math.floor(grid/2), idx=T.N-4-row*step, lat=grid%2?-2.8:2.8;
  const k={c, ci, hex:'#'+c.color.toString(16).padStart(6,'0'), mesh:m, body:m.userData.body, ai:isAI, isPlayer:!isAI, x:0, z:0, h:T.ang[idx], speed:0,
    idx, lap:0, maxLap:0, lat, spin:0, inv:0, boost:0, item:null, pending:0, pendItem:null, itemT:0, drift:0, driftDir:0,
    off:rand(-3,3), offT:0, skill, finished:false, finishTime:0, smokeT:0, wp:0, sv:0, dustT:0, rank:grid+1, rad:0.9+m.userData.len*0.1,
    mass:m.userData.len, charges:0, shield:0, draft:0, padCD:0, padSeen:null, padAim:false, stuckT:0, bestProg:0, tier:0, spinMax:1.3, shieldMesh:null, shadowMesh:attachBlobShadow(m,c)};
  const sm=new THREE.Mesh(shieldGeo,shieldMat);   // Buffer Shield bubble
  sm.scale.set(1.3,1.45,m.userData.len/(2*c.scale)+0.45); sm.position.y=1.3; sm.visible=false; m.add(sm); k.shieldMesh=sm;
  trackPoint(idx,lat,k); return k;
}
/* a season (all the tracks) or a cup (four): the same rivals in every race, points added up after each one */
const champTracks = (kind,cup) => kind==='cup' ? CUPS[cup].tracks : TRACKS.map((t,i)=>i);
const champName = s => s.kind==='cup' ? CUPS[s.cup].icon+' '+CUPS[s.cup].name : 'Season';
function newSeason(){
  const cup=mode==='cup'?selCup:-1, cupDef=cup>=0?CUPS[cup]:null;
  let others;
  if(cupDef&&cupDef.roster==='ng'){
    const ngPool=shuffle(CHARS.map((c,i)=>i).filter(i=>i!==selChar&&(CHARS[i].ng||CHARS[i].ngDiesel)));
    others=ngPool.slice(0,Math.min(raceRivalCount(),ngPool.length));
  } else {
    others=rivals(raceRivalCount());
  }
  season={kind:mode, cup, tracks:champTracks(mode,cup), round:0, roster:others.concat(selChar), pts:{}, skill:{}, laps:clamp(settings.laps,1,MAX_LAPS), items:!!settings.items};
  season.roster.forEach(ci=>season.pts[ci]=0);
  others.forEach((ci,g)=>season.skill[ci]=aiSkill(g,season.roster.length));
  saveSeason(0);
}
/* saves: one slot for the season and one for the cup in progress, kept in the browser, written at the start and after every race */
const SAVE_KEY='ssr_season_v1', CUP_KEY='ssr_cup_v1', saveKey = kind => kind==='cup' ? CUP_KEY : SAVE_KEY;
function saveSeason(nextRound){ try{ localStorage.setItem(saveKey(season.kind), JSON.stringify({round:nextRound, cup:season.cup, roster:season.roster, rosterNames:season.roster.map(ci=>CHARS[ci].name), pts:season.pts, skill:season.skill, selChar, selName:CHARS[selChar].name, diff, laps:season.laps, items:season.items, date:new Date().toISOString().slice(0,10)})); }catch(e){} }
function clearSeason(kind){ try{ localStorage.removeItem(saveKey(kind)); }catch(e){} }
function loadSeason(kind){
  try{ const s=JSON.parse(localStorage.getItem(saveKey(kind)));
    if(!s||!Array.isArray(s.roster)||s.roster.length<2||s.roster.length>CHARS.length||new Set(s.roster).size!==s.roster.length||!s.pts||typeof s.pts!=='object'||Array.isArray(s.pts)||!s.skill||typeof s.skill!=='object'||Array.isArray(s.skill)) return null;
    if(Array.isArray(s.rosterNames)&&s.rosterNames.length===s.roster.length){
      const mapped=s.rosterNames.map(n=>CHARS.findIndex(c=>c.name===n));
      if(mapped.every(ci=>ci>=0)&&new Set(mapped).size===mapped.length){
        const pts={}, skill={};
        s.roster.forEach((oldCi,k)=>{ const nci=mapped[k]; pts[nci]=s.pts[oldCi]; if(s.skill[oldCi]!==undefined) skill[nci]=s.skill[oldCi]; });
        s.roster=mapped; s.pts=pts; s.skill=skill;
        if(typeof s.selName==='string'){ const si=CHARS.findIndex(c=>c.name===s.selName); if(si>=0) s.selChar=si; }
      }
    }
    if(!s.roster.every(ci=>Number.isInteger(ci)&&CHARS[ci]&&typeof s.pts[ci]==='number'&&Number.isFinite(s.pts[ci])&&(ci===s.selChar||(typeof s.skill[ci]==='number'&&Number.isFinite(s.skill[ci]))))||!s.roster.includes(s.selChar)) return null;
    if(kind==='cup'&&!(Number.isInteger(s.cup)&&CUPS[s.cup])) return null;
    s.kind=kind; if(kind!=='cup') s.cup=-1; s.tracks=champTracks(kind,s.cup);
    s.laps=Number.isInteger(s.laps)&&s.laps>=1&&s.laps<=MAX_LAPS?s.laps:LAPS;
    s.items=typeof s.items==='boolean'?s.items:true;
    if(!Number.isInteger(s.round)||s.round<0||s.round>=s.tracks.length||!DIFFS[s.diff]) return null;
    return s;
  }catch(e){ return null; }
}
function continueSeason(kind){
  const s=loadSeason(kind); if(!s) return;
  mode=kind; selChar=s.selChar; diff=s.diff; if(kind==='cup') selCup=s.cup;
  season={kind, cup:s.cup, tracks:s.tracks, round:s.round, roster:s.roster.slice(), pts:Object.assign({},s.pts), skill:Object.assign({},s.skill), laps:s.laps, items:s.items};
  launchRace();
}
function newArcade(){
  const tracks=shuffle(TRACKS.map((_,i)=>i)).slice(0,ARCADE_CUTS.length);
  const others=rivals(Math.min(7,CHARS.length-1));
  season={kind:'arcade', cup:-1, tracks, cuts:ARCADE_CUTS.slice(), round:0, roster:others.concat(selChar), pts:{}, skill:{}, laps:ARCADE_LAPS, items:true, done:false, won:false, nextRoster:null};
  others.forEach((ci,g)=>season.skill[ci]=aiSkill(g,season.roster.length));
}
const ARCADE_KEY='ssr_arcade_v1';
function arcadeRecords(){ try{ const r=JSON.parse(localStorage.getItem(ARCADE_KEY)); return r&&typeof r==='object'?r:{}; }catch(e){ return {}; } }
function arcadeBest(di){ const r=arcadeRecords()[DIFFS[di].name]; return r&&typeof r==='object'?r:{round:0,wins:0}; }
function saveArcadeBest(round,won,di){
  const all=arcadeRecords(), name=DIFFS[di].name, cur=arcadeBest(di);
  all[name]={round:Math.max(cur.round||0,round), wins:(cur.wins||0)+(won?1:0)};
  try{ localStorage.setItem(ARCADE_KEY, JSON.stringify(all)); }catch(e){}
}
function beginFromMenu(){
  const sv=champ()&&loadSeason(mode);
  if(sv) return ask(mode==='cup' ? 'Starting a new cup will replace your saved '+CUPS[sv.cup].name+' (race '+(sv.round+1)+' / '+sv.tracks.length+').' : 'Starting a new season will replace your saved season (race '+(sv.round+1)+' / '+sv.tracks.length+').',
    mode==='cup' ? 'START A NEW CUP' : 'START A NEW SEASON', ()=>{ newSeason(); launchRace(); });
  if(arcadeMode()) newArcade();
  else if(champ()) newSeason();
  launchRace();
}
/* cup trophies: the best final place in each cup, for each difficulty */
const TROPHY_KEY='ssr_cups_v1', MEDALS=['🥇','🥈','🥉'];
/* achievements: lightweight badges kept in localStorage */
const ACH_KEY='ssr_ach_v1';
const ACHS=[
  {id:'first_win',  icon:'🏁', name:'First Victory',       desc:'Win a race against rivals'},
  {id:'rocket',     icon:'🚀', name:'Right on Time',       desc:'Land a Rocket Start'},
  {id:'turbo3',     icon:'💜', name:'Purple Sparks',       desc:'Release a level 3 mini-turbo'},
  {id:'slipstream', icon:'💨', name:'Draft Master',        desc:'Trigger a slipstream boost'},
  {id:'cup_win',    icon:'🏆', name:'Cup Champion',        desc:'Win any Cup (3+ rivals)'},
  {id:'cup_hard',   icon:'👑', name:'Express Legend',      desc:'Win any Cup on Hard'},
  {id:'season_win', icon:'🚂', name:'Controller of Sodor', desc:'Win a full Season'},
  {id:'arcade_win', icon:'🕹️', name:'Arcade Champion',     desc:'Survive and win all 6 Arcade rounds'},
  {id:'ghost_beat', icon:'👻', name:'Ghost Buster',        desc:'Beat a saved Time Trial ghost'},
  {id:'full_field', icon:'🎉', name:'Packed Yard',         desc:'Finish a race with 15+ rivals'},
  {id:'mirror_win', icon:'⇄',  name:'Wrong Way Round',     desc:'Win a race in Mirror mode'},
];
function loadAchs(){
  try{ const raw=JSON.parse(localStorage.getItem(ACH_KEY)); if(!raw||typeof raw!=='object'||Array.isArray(raw)) return {};
    const out={}; for(const a of ACHS) if(typeof raw[a.id]==='string') out[a.id]=raw[a.id]; return out;
  }catch(e){ return {}; }
}
let achData = loadAchs();
function unlockAch(id){
  if(achData[id]) return false;
  const a=ACHS.find(x=>x.id===id); if(!a) return false;
  achData[id]=new Date().toISOString().slice(0,10);
  try{ localStorage.setItem(ACH_KEY, JSON.stringify(achData)); }catch(e){}
  if(typeof toast==='function') toast(a.icon+' Achievement: <b>'+a.name+'</b>', 2.8);
  return true;
}
function cupRecords(){ try{ const r=JSON.parse(localStorage.getItem(TROPHY_KEY)); return r&&typeof r==='object' ? r : {}; }catch(e){ return {}; } }
function cupBest(ci,di){ const r=cupRecords()[CUPS[ci].name], v=r&&r[DIFFS[di].name]; return Number.isInteger(v)&&v>0 ? v : 0; }
function saveCupResult(ci,di,place){   // true when it beats the best place so far
  const all=cupRecords(), name=CUPS[ci].name, r=all[name]&&typeof all[name]==='object' ? all[name] : (all[name]={}), old=cupBest(ci,di);
  if(old&&old<=place) return false;
  r[DIFFS[di].name]=place; try{ localStorage.setItem(TROPHY_KEY, JSON.stringify(all)); }catch(e){} return true;
}
function launchRace(){
  initAudio();
  curTrack = hollowOn() ? HOLLOW.ti : (champ()||arcadeRun()) ? season.tracks[season.round] : selTrack;
  raceLaps = solo() ? LAPS : (champ()||arcadeRun()) ? season.laps : clamp(settings.laps,1,MAX_LAPS);
  raceItems = solo() ? false : (champ()||arcadeRun()) ? season.items : !!settings.items;
  raceMirror = mode==='single' && !!settings.mirror;
  raceWeather = mode==='single' ? (settings.weather||'') : '';
  buildWorld(curTrack); previewEngine=null;
  dyn=new THREE.Group(); world.add(dyn);
  karts=[]; boxes=[]; slicks=[]; trucks=[]; rings=[]; finishOrder=[]; smoke.length=0; pads=[]; signals=[];
  if(solo()){ player=makeKart(selChar,0,false,1,1); karts.push(player); }
  else {
    let order;
    if(arcadeRun()){ order=shuffle(season.roster.slice()); }
    else if(champ()){ order=season.roster.slice(); if(season.round>0) order.sort((a,b)=>season.pts[b]-season.pts[a]); }
    else order=rivals(raceRivalCount()).concat(selChar);
    const boost = arcadeRun() ? (ARCADE_BOOST[season.round]||0) : 0;
    order.forEach((ci,g)=>{ const me=ci===selChar, sk=me?1:(arcadeRun()?clamp(season.skill[ci]+boost,0.88,1.18):champ()?season.skill[ci]:aiSkill(g,order.length));
      const k=makeKart(ci,g,!me,sk,order.length); karts.push(k); if(me) player=k; });
    if(raceItems){
      const bg=new THREE.BoxGeometry(1.5,1.5,1.5), bm=gfx==='real'?new THREE.MeshLambertMaterial({map:getCrateTex()}):new THREE.MeshBasicMaterial({map:boxTex,transparent:true,opacity:0.92});
      for(const f of [0.12,0.37,0.62,0.87]) for(const lat of [-4,0,4]){ const p=trackPoint(Math.floor(f*T.N),lat,{}); const m=mesh(bg,bm,p.x,1.5,p.z,dyn); boxes.push({x:p.x,z:p.z,mesh:m,t:0}); }
    }
  }
  placePads(); setupGhost(); setupHollow();
  for(let i=0;i<200;i++){ const m=new THREE.Sprite(softSpriteMat({map:glowTex,color:C(0xffffff),transparent:true,opacity:0,depthWrite:false})); m.visible=false; dyn.add(m); smoke.push({m,life:0,rise:2,size:1}); }
  raceTime=0; countdown=3.999; lastCount=4; finishDelay=0; camH=player.h; lapStart=0; lastLap=0; bestLap=0; paused=false; flashT=0;
  startPress=-1; startArm=false; shakeT=0; posPopT=0; lastRank=0; splitT=0; warnT=0; wrongT=0; stats={items:0,hits:0,turbos:0,top:0,start:0};
  $('pause').style.display='none'; $('split').style.opacity=0; setLights(0); setH('warn','');
  seasonLine=''; if(champ()&&season.round>0){ const st=season.roster.slice().sort((a,b)=>season.pts[b]-season.pts[a]); seasonLine=' · '+season.pts[selChar]+' pts ('+ord(st.indexOf(selChar)+1)+')'; }
  musicStep=0; state='race'; syncMusicGain();
  $('menu').style.display='none'; $('results').style.display='none'; $('game').style.display='block'; $('msg').textContent='';
  $('item').style.display = raceItems ? 'flex' : 'none'; $('pos').style.display = karts.length<2 ? 'none' : 'block';
  buildMinimap(); engineSoundStart();
}
function toMenu(){
  menuStep = state==='race'&&!champ()&&!arcadeRun()&&!hollowOn() ? 'track' : 'home'; leaveHollow();
  if(typeof closeGalView==='function') closeGalView();
  state='menu'; season=null; paused=false; raceMirror=false; raceWeather=''; syncMusicGain(); engineSoundStop(); setLights(-1); $('pause').style.display='none'; if($('tctl').style.display==='flex') closeTouchCtl(); $('opts').style.display='none'; $('howto').style.display='none'; $('hof').style.display='none'; $('gallery').style.display='none'; if($('ach')) $('ach').style.display='none'; if($('juke')) $('juke').style.display='none'; if(typeof stopGalleryJob==='function') stopGalleryJob(); if(typeof stopJukebox==='function') stopJukebox(); $('menu').style.display='flex'; $('results').style.display='none'; $('game').style.display='none';
  buildWorld(menuTrack()); previewEngine=null; showPreview(); if(window.refreshMenu) refreshMenu();
}
function showPreview(){
  if(state!=='menu'||!world) return;
  if(previewEngine) drop(previewEngine);
  previewEngine=buildEngine(CHARS[selChar]); previewEngine.position.set(T.px[0],0,T.pz[0]); previewEngine.rotation.y=Math.atan2(T.tx[0],T.tz[0]); world.add(previewEngine);
  attachBlobShadow(previewEngine, CHARS[selChar]);
  if(headlightStrength(T.def)) addHeadlight(previewEngine, headlightStrength(T.def));
}
function flash(text, sec){ $('msg').textContent=text; flashT=sec; flashMsg=text; }
function lapCross(){
  const p=player; if(p.finished||p.lap<=p.maxLap) return;
  if(p.maxLap>=1){ lastLap=raceTime-lapStart; const prev=bestLap; if(!bestLap||lastLap<bestLap) bestLap=lastLap; if(ghostRec) ghostRec.laps.push(raceTime); showSplit(p.maxLap,lastLap,prev); }
  p.maxLap=p.lap; lapStart=raceTime;
  if(p.lap===raceLaps&&p.lap>1){ flash('FINAL LAP!',1.6); sfx.finalLap(); musicFill=true; } else if(p.lap>1&&p.lap<raceLaps) sfx.lap();
}
/* hall of fame: top times per track, kept in the browser. Races (Single Race, Cup and Season, with items and slipstream)
   and Time Trials (alone, no items) are ranked apart, so a time trial is only measured against other time trials */
const HOF_KEY='ssr_hof_v2', HOF_OLD='ssr_hof_v1', HOF_N=5;
const HOF_KINDS=[{id:'races', name:'Races'}, {id:'trial', name:'Time Trial'}];
const hofKind = () => mode==='trial' ? 'trial' : 'races';
let hofData=null;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function hofClean(arr){
  return Array.isArray(arr) ? arr.filter(e=>e&&typeof e==='object'&&Number.isFinite(+e.t)&&+e.t>0).map(e=>({t:+e.t, who:String(e.who||'Player'), eng:String(e.eng||''), mode:String(e.mode||''), date:String(e.date||'')})) : [];
}
function hofList(d, name, kind){   // {race:[], lap:[]} for one track and one kind, created when missing
  const tr = d[name]&&typeof d[name]==='object'&&!Array.isArray(d[name]) ? d[name] : (d[name]={}), h=tr[kind];
  if(h&&typeof h==='object'&&Array.isArray(h.race)&&Array.isArray(h.lap)){
    if(!h._ok){ h.race=hofClean(h.race); h.lap=hofClean(h.lap); Object.defineProperty(h,'_ok',{value:true}); }
    return h;
  }
  const fresh={race:[],lap:[]}; Object.defineProperty(fresh,'_ok',{value:true});
  return tr[kind]=fresh;
}
function hofSave(){ try{ localStorage.setItem(HOF_KEY, JSON.stringify(hofData)); return true; }catch(e){ return false; } }
function hofLoad(){
  if(hofData) return hofData;
  try{ hofData=JSON.parse(localStorage.getItem(HOF_KEY)); }catch(e){ hofData=null; }
  if(!hofData||typeof hofData!=='object'){ hofData={};
    try{ const old=JSON.parse(localStorage.getItem(HOF_OLD));   // times saved before the split: each one goes to its own kind
      if(old&&typeof old==='object'){
        for(const name in old) for(const key of ['race','lap']){ const l=old[name]&&old[name][key];
          if(Array.isArray(l)) for(const e of l) if(e&&typeof e.t==='number') hofList(hofData,name,e.mode==='Time Trial'?'trial':'races')[key].push(e); }
        if(hofSave()) localStorage.removeItem(HOF_OLD); } }catch(e){} }
  return hofData;
}
function hofGet(ti, kind){ return hofList(hofLoad(), TRACKS[ti].name, kind); }
function driverName(){ return String($('who').value||'').trim().slice(0,12)||'Player'; }
function hofAdd(ti, raceT, lapT){
  const h=hofGet(ti,hofKind()), res={race:-1, lap:-1};
  const base={who:driverName(), eng:player.c.name, mode:MODES.find(m=>m.id===mode).name+(mode==='trial'?'':' · '+DIFFS[diff].name), date:new Date().toISOString().slice(0,10)};
  for(const [key,t] of [['race',raceT],['lap',lapT]]){ if(t===null||!(t>0)) continue; const e=Object.assign({t},base); h[key].push(e); h[key].sort((a,b)=>a.t-b.t); if(h[key].length>HOF_N) h[key].length=HOF_N; res[key]=h[key].indexOf(e); }
  hofSave(); recCache.ti=-1; return res;
}
function hofTables(ti, kind, hl){
  const h=hofGet(ti,kind), races=kind==='races';   // the mode column only matters for races (Single Race, Cup or Season, and the difficulty)
  const tab=(title,list,mark)=>'<div><h3>'+title+'</h3><table>'+(list.length?list.map((e,i)=>'<tr class="'+(i===mark?'me':'')+'"><td>'+ord(i+1)+'</td><td>'+fmt(+e.t)+'</td><td>'+esc(e.who)+'</td><td>'+esc(e.eng)+'</td>'+(races?'<td class="dim">'+esc(e.mode)+'</td>':'')+'<td class="dim">'+esc(e.date)+'</td></tr>').join(''):'<tr><td class="dim">No times yet — be the first!</td></tr>')+'</table></div>';
  return '<div class="tables">'+tab('Best race times',h.race,hl?hl.race:-1)+tab('Best lap times',h.lap,hl?hl.lap:-1)+'</div>';
}
function getRec(ti, kind=hofKind()){ const h=hofGet(ti,kind); return h.race.length&&h.lap.length ? {total:+h.race[0].t, lap:+h.lap[0].t} : null; }
let hofTrack=0, hofShown='races';
function showHof(ti, kind){
  hofTrack=ti; if(kind) hofShown=kind;
  $('hofKinds').innerHTML=HOF_KINDS.map(k=>'<div class="trk'+(k.id===hofShown?' sel':'')+'" data-i="'+k.id+'">'+k.name+'</div>').join('');
  $('hofTracks').innerHTML=TRACKS.map((t,i)=>'<div class="trk'+(i===ti?' sel':'')+'" data-i="'+i+'">'+t.name+'</div>').join('');
  $('hofBody').innerHTML=hofTables(ti,hofShown,null); $('hof').style.display='flex'; syncClouds();
}

