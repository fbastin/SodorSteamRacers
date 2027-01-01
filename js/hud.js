// Sodor Steam Racers · race display, minimap and the results screen
'use strict';
/* ---------- HUD ---------- */
const ord=n=>n+(['th','st','nd','rd'][n%10>3||Math.floor(n/10)===1?0:n%10]||'th');
const fmt=t=>{ const cs=Math.max(0,Math.round((Number.isFinite(t)?t:0)*100)), m=Math.floor(cs/6000), s=Math.floor(cs%6000/100), f=cs%100; return m+':'+(s<10?'0':'')+s+'.'+(f<10?'0':'')+f; };
let mapT=null, mapBg=null, mapAcc=1;
const ITEM_KEYS = Object.keys(ITEMS);
function buildMinimap(){ mapAcc=1; let a=1e9,b=-1e9,c=1e9,d=-1e9; for(let i=0;i<T.N;i++){ a=Math.min(a,T.px[i]); b=Math.max(b,T.px[i]); c=Math.min(c,T.pz[i]); d=Math.max(d,T.pz[i]); }
  const s=146/Math.max(b-a,d-c); mapT={s, ox:85+(a+b)/2*s, oy:85+(c+d)/2*s};
  mapBg=document.createElement('canvas'); mapBg.width=170; mapBg.height=170; const g=mapBg.getContext('2d');   // the track is drawn once, not every frame
  g.lineJoin='round'; g.beginPath(); for(let i=0;i<=T.N;i+=2){ const j=i%T.N; i?g.lineTo(mx(T.px[j]),my(T.pz[j])):g.moveTo(mx(T.px[j]),my(T.pz[j])); } g.closePath();
  g.strokeStyle='#000a'; g.lineWidth=8; g.stroke(); g.strokeStyle='#fff'; g.lineWidth=4; g.stroke();
  const s0=trackPoint(0,-HW,{}), s1=trackPoint(0,HW,{}); g.strokeStyle='#ffd53d'; g.lineWidth=3; g.beginPath(); g.moveTo(mx(s0.x),my(s0.z)); g.lineTo(mx(s1.x),my(s1.z)); g.stroke();
  for(const p of pads){ const q=trackPoint(p.i+2,p.lat,{}); g.fillStyle='#ffa020'; g.beginPath(); g.arc(mx(q.x),my(q.z),3,0,7); g.fill(); }
}
const mx=x=>mapT.ox-x*mapT.s, my=z=>mapT.oy-z*mapT.s;
const hudC={}, hudEl={};   // last values written and cached DOM elements, so the page is only touched when something changes
const $h = id => hudEl[id] || (hudEl[id] = $(id));
let mapCtx = null;
/* the race display's classes on a touch screen: stick for Steering on Joystick, the joystick instead of ◀ ▶; sides for Screen sides, without
   either; swap for Swap sides, the joystick or ◀ ▶ on the right and the other buttons on the left (all in Options, Touch controls) */
const touchClass = () => 'touch'+({stick:' stick', sides:' sides'}[settings.steer]||'')+(settings.swap?' swap':'');
function setH(id,v){ if(hudC[id]!==v){ hudC[id]=v; $h(id).innerHTML=v; } }
function setS(id,p,v){ const key=id+'.'+p; if(hudC[key]!==v){ hudC[key]=v; $h(id).style[p]=v; } }
function hud(dt){
  const r=lastRank||player.rank; setH('pos',r+'<small>'+ord(r).slice(String(r).length)+'</small>');
  const arc=arcadeRun(), arcCut=arc?season.cuts[season.round]:0, arcDanger=arc&&r>arcCut;
  if(hudC.arcD!==arcDanger){ hudC.arcD=arcDanger; $h('pos').classList.toggle('danger', arcDanger); }
  if(posPopT>0) posPopT-=dt; setS('pos','transform','scale('+(1+Math.max(0,posPopT)*1.3).toFixed(2)+')');
  setH('lap','Lap '+clamp(player.lap,1,raceLaps)+' / '+raceLaps);
  setH('time',fmt(player.finished?player.finishTime:raceTime));
  setH('speed',Math.round(Math.abs(player.speed)*3.2)+'<small> km/h</small>');
  const arcLine=arc?'Arcade · Round '+(season.round+1)+' / '+season.tracks.length+(arcCut===1?' · FINAL (1st wins!)':' · Top '+arcCut+' advance')+(arcDanger?' · ⚠ DANGER':'')+'<br>':'';
  let info=(arcLine || (champ()?champName(season)+' · Race '+(season.round+1)+' / '+season.tracks.length+seasonLine+'<br>':mode==='trial'?'Time Trial · ':''))+trackDef(curTrack).name+(raceMirror?' · Mirror':'')+(raceWeather?' · '+raceWeather[0].toUpperCase()+raceWeather.slice(1):'');
  if(lastLap) info+='<br>Last lap '+fmt(lastLap)+' · Best '+fmt(bestLap);
  if(mode==='trial'){ const rec=getRecCached(); if(rec) info+='<br>Record '+fmt(rec.total)+' · Lap '+fmt(rec.lap); if(ghost) info+='<br>👻 Ghost '+fmt(ghost.t)+' · '+CHARS[ghost.ci].name; }
  if(hollowOn()) info+=hollowInfo();
  setH('info',info);
  let ih='';
  if(player.pending>0){ ih=ITEMS[ITEM_KEYS[Math.floor(performance.now()/80)%ITEM_KEYS.length]].icon; }
  else if(player.item) ih=(player.item==='triple'?flames(player.charges):ITEMS[player.item].icon)+'<span>'+ITEMS[player.item].name+(player.item==='triple'?' ×'+player.charges:'')+'</span>';
  setH('item',ih);
  setS('drift','opacity',player.drift>0?'1':'0'); setS('driftBar','width',clamp(player.drift/TIER_T[3]*100,0,100).toFixed(0)+'%'); setS('driftBar','background',['#ffffff','#4cc9ff','#ffa630','#c77dff'][player.tier]);
  const cls=touchMode?touchClass():'', gameEl=$h('game');
  if(gameEl.className!==cls) gameEl.className=cls;   // the element's own, rather than a value kept here: the touch controls page shows the buttons with it too
  mapAcc+=dt;
  if(mapAcc>=0.05){ mapAcc=0;
    const g=mapCtx||(mapCtx=$h('map').getContext('2d')); g.clearRect(0,0,170,170); if(mapBg) g.drawImage(mapBg,0,0);
    if(ghostMesh&&ghostMesh.visible){ g.beginPath(); g.arc(mx(ghostMesh.position.x),my(ghostMesh.position.z),5,0,7); g.strokeStyle='#fff'; g.lineWidth=2; g.stroke(); }
    if(hollow){ const p=hollow.m.position; g.beginPath(); g.arc(mx(p.x),my(p.z),5,0,7); g.fillStyle='#58e89a'; g.fill(); g.lineWidth=1; g.strokeStyle='#04080a'; g.stroke(); }
    for(const k of karts){ g.beginPath(); g.arc(mx(k.x),my(k.z),k.isPlayer?6:4,0,7); g.fillStyle=k.hex; g.fill(); g.lineWidth=k.isPlayer?3:1; g.strokeStyle=k.isPlayer?'#ffd53d':'#fff'; g.stroke(); }
  }
}
let recCache={ti:-1, rec:null};
function getRecCached(){ if(recCache.ti!==curTrack) recCache={ti:curTrack, rec:getRec(curTrack,'trial')}; return recCache.rec; }   // shown in Time Trial only
function showResults(){
  if(hollowOn()&&hollow){ const r=hollowResults(); setH('warn',''); setLights(-1); setTitle($('resTitle'),r.title); $('resBody').innerHTML=r.html; $('again').textContent=r.btn; $('results').style.display='flex'; $('msg').textContent=''; syncClouds(); return; }   // no Hall of Fame there
  const rest=karts.filter(k=>!k.finished).sort((a,b)=>(b.lap*T.N+b.idx)-(a.lap*T.N+a.idx));
  const all=finishOrder.concat(rest), pr=all.indexOf(player)+1;
  const recRace=raceLaps===LAPS&&!raceMirror&&!raceWeather&&(mode==='trial'||karts.length>1);
  const hr=hofAdd(curTrack, recRace?player.finishTime:null, (raceMirror||raceWeather)?null:(bestLap||player.finishTime/raceLaps)), newGhost=saveGhostIfBest();
  const newAchs=[], tryAch=id=>{ if(unlockAch(id)){ const a=ACHS.find(x=>x.id===id); if(a) newAchs.push(a); } };
  if(mode==='trial'&&ghost&&player.finishTime<ghost.t) tryAch('ghost_beat');
  if(karts.length>=16) tryAch('full_field');
  if(karts.length>1&&pr===1){ tryAch('first_win'); if(raceMirror) tryAch('mirror_win'); }
  const statsLine='<h2>Best lap '+fmt(bestLap||player.finishTime/raceLaps)+' · Top speed '+Math.round(stats.top*3.2)+' km/h · Mini-turbos '+stats.turbos+(raceItems?' · Items used '+stats.items+' · Hits taken '+stats.hits:'')+(karts.length>1?' · Started '+ord(stats.start||karts.length):'')+'</h2>';
  setH('warn',''); setLights(-1);
  const customTags=[raceLaps!==LAPS?(raceLaps+' '+(raceLaps===1?'lap':'laps')):'', karts.length<2?'solo':'', raceMirror?'Mirror':'', raceWeather?(raceWeather[0].toUpperCase()+raceWeather.slice(1)):''].filter(Boolean);
  const note=(hr.race>=0||hr.lap>=0)?'<h3>🏅 Hall of Fame — '+[hr.race>=0?ord(hr.race+1)+' best race time':'', hr.lap>=0?ord(hr.lap+1)+' best lap':''].filter(Boolean).join(' · ')+' on '+TRACKS[curTrack].name+'</h3>':(!recRace&&!arcadeRun()?'<h2>Custom race ('+customTags.join(' · ')+') — only standard '+LAPS+'-lap races with rivals count for records.</h2>':'');
  let title, html, btn='RACE AGAIN';
  if(mode==='trial'){
    title=hr.race===0?'NEW RECORD! 🏆':'TIME TRIAL';
    html='<h3>'+TRACKS[curTrack].name+' · '+player.c.name+' · Race '+fmt(player.finishTime)+' · Best lap '+fmt(bestLap||player.finishTime/raceLaps)+'</h3>'+hofTables(curTrack,'trial',hr)+(newGhost?'<h2>👻 New ghost saved — race against it next time!</h2>':'');
    btn='TRY AGAIN';
  } else if(arcadeRun()){
    const cut=season.cuts[season.round], n=season.tracks.length, last=season.round===n-1, survived=pr<=cut;
    if(!season.scored){
      season.scored=true;
      saveArcadeBest(season.round+1, last&&pr===1, diff);
      if(!survived || last){ season.done=true; season.won=last&&pr===1; season.nextRoster=null; }
      else { season.nextRoster=all.slice(0,cut).map(k=>k.ci); }
    }
    const rTitle='Round '+(season.round+1)+' / '+n+' · '+TRACKS[curTrack].name+(cut===1?' · FINAL':' · Top '+cut+' advance');
    html='<div><h3>'+rTitle+'</h3><table>'+all.map((k,i)=>{
      const q=i<cut, cls=(k.isPlayer?'me ':'')+(q?'qual':'elim')+(i===cut-1?' cutline':'');
      return '<tr class="'+cls+'"><td>'+ord(i+1)+'</td><td>'+k.c.name+'</td><td>'+(k.finished?fmt(k.finishTime):'—')+'</td><td>'+(q?(last?'WIN':'✓ IN'):'✕ OUT')+'</td></tr>';
    }).join('')+'</table></div>';
    if(!survived){
      title='ELIMINATED! · '+ord(pr);
      html+='<h2>You finished '+ord(pr)+' — you needed Top '+cut+' on '+TRACKS[curTrack].name+'. Better luck next run!</h2>';
      btn='RETRY ARCADE';
    } else if(last){
      title='ARCADE CHAMPION! 🏆';
      playJingle('champion'); sfx.cheer(); tryAch('arcade_win');
      html+='<h2>You conquered all '+n+' knockout rounds on '+DIFFS[diff].name+' difficulty!</h2>';
      btn='NEW ARCADE';
    } else {
      const outNames=all.slice(cut).map(k=>k.c.name).join(', ');
      const nextCut=season.cuts[season.round+1];
      title='QUALIFIED! · Top '+cut;
      html+='<h2>Eliminated: '+outNames+'. Next round: '+TRACKS[season.tracks[season.round+1]].name+(nextCut===1?' (FINAL — 1v1!)':' (Top '+nextCut+' advance, harder AI)')+'.</h2>';
      btn='NEXT ROUND ('+(season.round+2)+'/'+n+')';
    }
  } else {
    const sea=champ(), cup=sea&&season.kind==='cup', n=sea?season.tracks.length:0, last=sea&&season.round===n-1;
    if(sea && !season.scored){ all.forEach((k,i)=>season.pts[k.ci]+=racePoints(i,all.length)); season.scored=true; if(last) clearSeason(season.kind); else saveSeason(season.round+1);
      if(last&&cup){ const place=season.roster.slice().sort((a,b)=>season.pts[b]-season.pts[a]).indexOf(selChar)+1; season.place=place; season.newBest=place<=3&&season.roster.length>=4&&saveCupResult(season.cup,diff,place); } }
    const rTitle=TRACKS[curTrack].name+(raceLaps!==LAPS?' · '+raceLaps+(raceLaps===1?' lap':' laps'):'')+(raceMirror?' · Mirror':'')+(raceWeather?' · '+raceWeather[0].toUpperCase()+raceWeather.slice(1):'');
    const race='<div><h3>'+rTitle+'</h3><table>'+all.map((k,i)=>'<tr class="'+(k.isPlayer?'me':'')+'"><td>'+ord(i+1)+'</td><td>'+k.c.name+'</td><td>'+(k.finished?fmt(k.finishTime):'—')+'</td>'+(sea?'<td>+'+racePoints(i,all.length)+'</td>':'')+'</tr>').join('')+'</table></div>';
    title = karts.length<2 ? 'FINISH! · '+fmt(player.finishTime) : pr===1 ? 'YOU WIN! 🏆' : 'You finished '+ord(pr);
    html = race;
    if(sea){
      const st=season.roster.slice().sort((a,b)=>season.pts[b]-season.pts[a]);
      html='<div class="tables">'+race+'<div><h3>'+(last?'Final standings':'Standings after race '+(season.round+1)+' / '+n)+'</h3><table>'+st.map((ci,i)=>'<tr class="'+(ci===selChar?'me':'')+'"><td>'+ord(i+1)+'</td><td>'+CHARS[ci].name+'</td><td>'+season.pts[ci]+' pts</td></tr>').join('')+'</table></div></div>';
      if(last&&cup){ const c=CUPS[season.cup], pl=season.place, enough=season.roster.length>=4;
        title = pl===1 ? 'CUP WINNER! 🏆' : 'Cup over — '+CHARS[st[0]].name+' wins the cup'; btn='NEXT: '+CUPS[(season.cup+1)%CUPS.length].name.toUpperCase(); if(pl===1){ playJingle('champion'); sfx.cheer(); if(enough){ tryAch('cup_win'); if(diff===2) tryAch('cup_hard'); } }
        html+='<h2>'+(!enough ? c.name+': you finished '+ord(pl)+' (at least 3 rivals are needed for a trophy)' : pl<=3 ? MEDALS[pl-1]+' '+['Gold','Silver','Bronze'][pl-1]+' trophy — '+c.name+' ('+DIFFS[diff].name+')'+(season.newBest?' · new best!':'') : c.name+': you finished '+ord(pl)+' — the top three win a trophy')+'</h2>'; }
      else if(last){ title = st[0]===selChar ? 'SEASON CHAMPION! 🏆' : 'Season over — '+CHARS[st[0]].name+' is champion'; btn='NEW SEASON'; if(st[0]===selChar){ playJingle('champion'); sfx.cheer(); tryAch('season_win'); } }
      else { title='Race '+(season.round+1)+' — '+(pr===1?'You win! 🏆':'you finished '+ord(pr)); btn='NEXT RACE'; html+='<h2>💾 '+(cup?'Cup':'Season')+' saved — you can stop here and pick it up later with “Continue '+(cup?'Cup':'Season')+'” in the menu.</h2>'; }
    }
  }
  const achLine = newAchs.length ? '<h3>'+newAchs.map(a=>a.icon+' Achievement: '+esc(a.name)).join(' &nbsp;·&nbsp; ')+'</h3>' : '';
  $('results').classList.toggle('many', all.length>8);
  setTitle($('resTitle'),title); $('resBody').innerHTML=html+(mode==='trial'?'':note)+achLine+statsLine; $('again').textContent=btn;
  $('results').style.display='flex'; $('msg').textContent=''; syncClouds();
}
function nextAction(){
  if(arcadeRun()){
    if(season && !season.done && season.nextRoster){ season.round++; season.roster=season.nextRoster; season.nextRoster=null; season.scored=false; launchRace(); }
    else beginFromMenu();
  }
  else if(champ()){ if(season && season.round<season.tracks.length-1){ season.round++; season.scored=false; launchRace(); }
    else { if(mode==='cup'&&season) selCup=(season.cup+1)%CUPS.length; beginFromMenu(); } }   // after a cup, on to the next one
  else launchRace();
}

