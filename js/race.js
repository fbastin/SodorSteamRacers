// Sodor Steam Racers · racing: start lights, boost pads, ghosts, items, computer drivers, kart physics, the main update
'use strict';
/* ---------- race extras: start lights, rocket start, boost pads, signals, ghost, engine sound ---------- */
let flashMsg='', warnMsg='', rankHold=0, lightsT=0, bumpCD=0, seasonLine='';
const shieldGeo = new THREE.SphereGeometry(1,20,14);
const shieldMat = new THREE.MeshBasicMaterial({color:C(0x7fd4ff),transparent:true,opacity:0.22,depthWrite:false});
const ITEM_GEO = {
  oil: new THREE.CircleGeometry(1.6,16),
  ring: new THREE.RingGeometry(0.8,1,32),
  tBody: new THREE.BoxGeometry(1.3,1.0,1.8),
  tBase: new THREE.BoxGeometry(1.4,0.2,2.0),
  tFace: new THREE.CircleGeometry(0.42,16),
  tPupil: new THREE.CircleGeometry(0.06,12),
  tWheel: new THREE.CylinderGeometry(0.3,0.3,0.14,10),
};
const ITEM_MAT = {
  oil: new THREE.MeshBasicMaterial({color:C(0x0a0a12),transparent:true,opacity:0.85}),
  tFace: new THREE.MeshBasicMaterial({map:FACE_G,transparent:true}),
};
const padTex = canvasTex(64,128,(g,w,h)=>{ g.fillStyle='rgba(255,120,0,0.32)'; g.fillRect(0,0,w,h); g.strokeStyle='#ffd53d'; g.lineWidth=9; g.lineCap='round'; g.lineJoin='round';
  for(let y=6;y<h;y+=32){ g.beginPath(); g.moveTo(10,y+20); g.lineTo(w/2,y); g.lineTo(w-10,y+20); g.stroke(); } });
padTex.wrapT = THREE.RepeatWrapping;
function setLights(n){   // railway signal lights: n red lamps lit, 4 = all green, -1 = hidden
  const el=$('lights'); $('msg').classList.toggle('cd',n>=0);   // while the lights show, the countdown and GO! keep clear of them (#msg.cd)
  if(n<0){ el.style.display='none'; return; }
  el.style.display='flex'; el.innerHTML=[0,1,2].map(i=>'<i class="'+(n>=4?'g':(i<n?'r':''))+'"></i>').join('');
  if(n>=4) lightsT=1.1;
}
function launchStart(){   // rocket start: accelerate in the moment just before GO; too early stalls the engine
  if(!player.ai&&startPress>0){
    if(startPress<=1.55){ player.boost=Math.max(player.boost,1.2); flash('ROCKET START!',1.3); sfx.rocket(); unlockAch('rocket'); }
    else if(startPress>2.5){ player.spin=0.7; player.spinMax=0.7; flash('TOO EARLY!',1.3); sfx.stall(); }
  }
  for(const k of karts) if(k.ai&&Math.random()<0.2+(k.skill-0.93)*4) k.boost=Math.max(k.boost,0.8);
  startPress=-1; if(stats) stats.start=player.rank;
}
function warn(text,sec){ warnMsg=text; warnT=sec; }
function toast(html,sec){ setH('split',html); $('split').style.opacity=1; splitT=sec; }
function showSplit(n,t,prev){
  let d=null, vs='';
  if(ghost&&ghost.laps&&ghost.laps[n-1]){ d=raceTime-ghost.laps[n-1]; vs=' vs ghost'; } else if(prev){ d=t-prev; vs=' vs best lap'; }
  toast('Lap '+n+' &nbsp;'+fmt(t)+(d===null?'':' &nbsp;<b style="color:'+(d<=0?'#7dff7a':'#ff7a6b')+'">'+(d<=0?'−':'+')+Math.abs(d).toFixed(2)+'</b><small>'+vs+'</small>'),2.6);
}
function placePads(){   // three boost pads on the straightest parts of the track, the same every race
  const N=T.N, ang=i=>{ i=(i%N+N)%N; return Math.atan2(T.tx[i],T.tz[i]); }, picked=[], gap=Math.floor(N/4.5);
  const boxIdx=[0.12,0.37,0.62,0.87].map(f=>Math.floor(f*N)), far=(i,j)=>{ const d=Math.abs(i-j); return Math.min(d,N-d); };
  for(const lim of [0.05,0.1,0.18,0.3]){
    for(let i=0;i<N&&picked.length<3;i+=2){
      if(i<N*0.08||i>N*0.95||Math.abs(angDiff(ang(i+16),ang(i)))>lim) continue;
      if(picked.some(j=>far(i,j)<gap)||boxIdx.some(j=>far(i,j)<10)) continue;
      picked.push(i);
    }
    if(picked.length>=3) break;
  }
  picked.forEach((i,n)=>{ const p={i, len:4, lat:[0,3.4,-3.4][n%3], hw:2.3}; pads.push(p); dyn.add(padMesh(p)); });
}
function padMesh(p){
  const pos=[], uv=[], idx=[], N=T.N;
  for(let j=0;j<=p.len;j++){ const i=(p.i+j)%N; for(const s of [-1,1]){ const l=p.lat+s*p.hw; pos.push(T.px[i]+T.nx[i]*l,0.08,T.pz[i]+T.nz[i]*l); uv.push(s<0?0:1, j/p.len*1.6); }
    if(j<p.len){ const a=j*2; idx.push(a,a+1,a+2, a+1,a+3,a+2); } }
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); g.setIndex(idx);
  return new THREE.Mesh(g,new THREE.MeshBasicMaterial({map:padTex,transparent:true,depthWrite:false,side:THREE.DoubleSide,toneMapped:false}));
}
function fireSignal(src,tg){   // Red Signal: after a short warning the race leader is stopped
  const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:C(0xff2a1a),transparent:true,depthWrite:false,fog:false})); sp.scale.set(4.5,4.5,1); dyn.add(sp);
  signals.push({tg,t:1.5,mesh:sp});
  if(tg.isPlayer){ warn('🚦 RED SIGNAL! '+src.c.name+' is aiming at you',1.5); sfx.alarm(); }
  else if(src.isPlayer){ toast('🚦 Red Signal sent to '+tg.c.name,1.5); sfx.sent(); }
}
/* time trial ghost: the best run on each track, sampled every 0.1 s and kept in the browser */
const GHOST_DT=0.1;
const ghostKey = ti => 'ssr_ghost_'+trackDef(ti).name;
function loadGhost(ti){
  try{ const g=JSON.parse(localStorage.getItem(ghostKey(ti)));
    if(!g||typeof g!=='object') return null;
    if(typeof g.cn==='string'){ const ni=CHARS.findIndex(c=>c.name===g.cn); if(ni>=0) g.ci=ni; }
    if(typeof g.t==='number'&&Number.isFinite(g.t)&&g.t>0&&Number.isInteger(g.ci)&&CHARS[g.ci]&&Array.isArray(g.d)&&g.d.length>=6&&g.d.length%3===0&&g.d.every(Number.isFinite)&&Array.isArray(g.laps)) return g;
  }catch(e){} return null;
}
function setupGhost(){
  ghost=null; ghostRec=null; ghostMesh=null;
  if(mode!=='trial') return;
  ghostRec={ci:player.ci, d:[Math.round(player.x*10),Math.round(player.z*10),Math.round(player.h*100)], laps:[], acc:0};
  ghost=loadGhost(curTrack); if(!ghost) return;
  ghostMesh=buildEngine(CHARS[ghost.ci]);
  ghostMesh.traverse(o=>{ if(o.isMesh){ o.material=o.material.clone(); o.material.transparent=true; o.material.opacity=0.32; o.material.depthWrite=false; o.castShadow=false; } });
  ghostMesh.visible=false; dyn.add(ghostMesh);
}
function updateGhost(dt){
  if(!ghostRec||countdown>0) return;
  if(!player.finished){ ghostRec.acc+=dt; while(ghostRec.acc>=GHOST_DT){ ghostRec.acc-=GHOST_DT; ghostRec.d.push(Math.round(player.x*10),Math.round(player.z*10),Math.round(player.h*100)); } }
  if(!ghostMesh) return;
  const d=ghost.d, f=raceTime/GHOST_DT, i=Math.floor(f), n=d.length/3;
  if(i+1>=n){ ghostMesh.visible=false; return; }
  const a=i*3, b=a+3, t=f-i, h0=d[a+2]/100;
  ghostMesh.visible=true; ghostMesh.position.set((d[a]+(d[b]-d[a])*t)/10,0,(d[a+1]+(d[b+1]-d[a+1])*t)/10);
  ghostMesh.rotation.y=h0+angDiff(d[b+2]/100,h0)*t; animEngine(ghostMesh,raceTime*60,0,raceTime);
}
function saveGhostIfBest(){
  if(!ghostRec||mode!=='trial') return false;
  const t=player.finishTime; if(ghost&&ghost.t<=t) return false;
  try{ localStorage.setItem(ghostKey(curTrack), JSON.stringify({t, ci:ghostRec.ci, cn:CHARS[ghostRec.ci].name, laps:ghostRec.laps, d:ghostRec.d})); return true; }catch(e){ return false; }
}
function engineSoundStart(){ engineAudio.start(player); }
function engineSoundUpdate(){ engineAudio.update(0); }
function engineSoundStop(){ engineAudio.stop(); }
function finishSound(k){
  if(typeof shed17FinishSound==='function' && shed17FinishSound(k)) return;
  if(typeof coldyFinishSound==='function' && coldyFinishSound(k)) return;
  engineWhistle(k.c,{pattern:[[0,0.3],[0.4,0.9]]});
  const place=finishOrder.length;
  if(mode==='trial'){ const r=getRec(curTrack,'trial'); playJingle(!r||k.finishTime<r.total?'win':'podium'); }
  else if(hollowOn()) playJingle('podium');
  else { playJingle(place===1?'win':place<=3?'podium':'other'); if(place<=3) sfx.cheer(); }
}
function updateExtras(dt){
  if(bumpCD>0) bumpCD-=dt;
  if(lightsT>0){ lightsT-=dt; if(lightsT<=0) setLights(-1); }
  if(splitT>0){ splitT-=dt; if(splitT<=0) $('split').style.opacity=0; }
  padTex.offset.y=(padTex.offset.y-dt*1.6)%1;
  for(let i=signals.length-1;i>=0;i--){ const s=signals[i], tg=s.tg; s.t-=dt;
    s.mesh.position.set(tg.x,4.3*tg.c.scale+Math.sin(s.t*20)*0.2,tg.z); s.mesh.material.opacity=0.6+0.4*Math.sin(s.t*25);
    if(s.t<=0){ if(!tg.finished) hit(tg); drop(s.mesh); signals.splice(i,1); } }
  updateGhost(dt); updateHollow(dt);
  const along=T.ang[player.idx];
  if(!player.finished&&countdown<=0&&Math.abs(player.speed)>2&&Math.abs(angDiff(player.h,along))>1.9) wrongT+=dt; else wrongT=0;
  if(warnT>0) warnT-=dt;
  setH('warn', warnT>0 ? warnMsg : wrongT>0.8 ? '⛔ WRONG WAY!' : (player.stuckT>3.5&&!player.finished&&countdown<=0) ? (touchMode?'Stuck? Getting you back on the track…':'Stuck? Press R to get back on the track') : '');
  if(player.rank!==lastRank){ rankHold+=dt; if(!lastRank||countdown>0||player.finished||rankHold>0.3){ if(lastRank&&countdown<=0) posPopT=0.3; lastRank=player.rank; rankHold=0; } } else rankHold=0;
}

/* ---------- items ---------- */
function rollItem(k){
  const r=k.rank, w={boost:1+r*0.4, oil:Math.max(0,3-r*0.25), truck:2, whistle:0.4+r*0.2, shield:Math.max(0.2,1.3-r*0.12), triple:r>=3?0.3+(r-3)*0.35:0, signal:r>=4&&karts.length>2?(r-3)*0.22:0};
  let tot=0; for(const n in w) tot+=w[n]; let x=Math.random()*tot;
  for(const n in w){ x-=w[n]; if(x<=0) return n; } return 'boost';
}
function hit(k){ if(k.inv>0||k.finished) return;   // engines that have finished are out of the fight
  if(k.shield>0){ k.shield=0; k.inv=0.6; if(k.isPlayer){ sfx.shieldPop(); toast('🛡️ The shield saved you!',1.2); } return; }
  k.spin=1.3; k.spinMax=1.3; k.inv=2.6; k.boost=0; k.drift=0; k.tier=0; if(k.isPlayer){ shakeT=0.45; if(stats) stats.hits++; sfx.hit(); } else sfx.hit(spot(k.x,k.z,45),0.6); }
function useItem(k){
  const it=k.item; if(!it) return; k.item=null; if(k.isPlayer&&stats) stats.items++;
  if(it==='triple'){ k.charges--; if(k.charges>0){ k.item='triple'; k.itemT=rand(1.2,2.5); } k.boost=Math.max(k.boost,1.2); sfx.boost(atK(k)); return; }
  if(it==='shield'){ k.shield=8; if(k.isPlayer) sfx.shield(); return; }
  if(it==='signal'){ const tg=karts.filter(o=>o!==k&&!o.finished).sort((a,b)=>a.rank-b.rank)[0]; if(tg) fireSignal(k,tg); return; }
  const fx=Math.sin(k.h), fz=Math.cos(k.h);
  if(it==='boost'){ k.boost=1.6; sfx.boost(atK(k)); }
  else if(it==='oil'){
    const m=mesh(ITEM_GEO.oil, ITEM_MAT.oil, k.x-fx*3.2,0.1,k.z-fz*3.2, dyn); m.rotation.x=-Math.PI/2;
    const si=(k.idx-2+T.N)%T.N, sx=m.position.x, sz=m.position.z; slicks.push({x:sx,z:sz,mesh:m,i:si,lat:(sx-T.px[si])*T.nx[si]+(sz-T.pz[si])*T.nz[si]}); sfx.oil(atK(k));
  } else if(it==='truck'){
    const g=new THREE.Group(); mesh(ITEM_GEO.tBody, M.grey, 0,1.0,0, g); mesh(ITEM_GEO.tBase, M.black, 0,0.45,0, g);
    mesh(ITEM_GEO.tFace, ITEM_MAT.tFace, 0,1.0,0.91, g);
    for(const sx of [-0.145,0.145]) mesh(ITEM_GEO.tPupil, E.pupil, sx,1.085,0.915, g);
    for(const x of [-0.65,0.65]) for(const z of [-0.6,0.6]){ const w=mesh(ITEM_GEO.tWheel, M.black, x,0.3,z, g); w.rotation.z=Math.PI/2; }
    dyn.add(g); trucks.push({mesh:g, f:k.idx+2, lat:clamp(k.lat,-HW+1,HW-1), owner:k, life:6, x:k.x, z:k.z});
    sfx.truck(atK(k));
  } else if(it==='whistle'){
    const m=mesh(ITEM_GEO.ring, new THREE.MeshBasicMaterial({color:C(0xffffff),transparent:true,side:THREE.DoubleSide}), k.x,0.5,k.z, dyn); m.rotation.x=-Math.PI/2;
    rings.push({mesh:m,t:0}); for(const o of karts) if(o!==k && (o.x-k.x)**2+(o.z-k.z)**2 < 15*15) hit(o);
    { const d=atK(k); if(d) engineWhistle(k.c,{dest:d}); }
    whistlePuff(k);
  }
}

/* ---------- kart update ---------- */
const TIER_COL=[0xdddddd,0x4cc9ff,0xffa630,0xc77dff], TIER_T=[0,0.7,1.5,2.4], TIER_BOOST=[0,0.6,1.0,1.45];
const driftTier = t => t>=TIER_T[3]?3:t>=TIER_T[2]?2:t>=TIER_T[1]?1:0;
const prog = k => k.lap*T.N+k.idx+(k.fr||0);
const isSteamy = c => c.type==='steam'||!!c.tram;
function bendAt(i){ return T.bend[(i%T.N+T.N)%T.N]; }
function aiUseItem(k, dt, bend){   // computer engines wait for a good moment before using an item
  k.itemT-=dt; if(k.itemT>0) return;
  const it=k.item, me=prog(k), d2=o=>(o.x-k.x)**2+(o.z-k.z)**2;
  let go=k.itemT<-7;
  if(it==='boost'||it==='triple') go=go||bend<0.12||k.rank>=5;
  else if(it==='oil') go=go||karts.some(o=>o!==k&&me-prog(o)>1&&me-prog(o)<9);
  else if(it==='truck') go=go||karts.some(o=>o!==k&&!o.finished&&prog(o)-me>2&&prog(o)-me<28&&Math.abs(o.lat-k.lat)<4);
  else if(it==='whistle') go=go||karts.some(o=>o!==k&&o.inv<=0&&d2(o)<13*13);
  else if(it==='shield') go=go||signals.some(s=>s.tg===k)||trucks.some(t=>t.owner!==k&&d2(t)<22*22);
  else go=true;
  if(go) useItem(k);
}
function resetKart(k){
  const i=k.idx; trackPoint(i,0,k); k.lat=0; k.h=Math.atan2(T.tx[i],T.tz[i]); k.speed=0; k.spin=0; k.boost=0; k.drift=0; k.tier=0;
  k.inv=Math.max(k.inv,1.5); k.stuckT=0; k.bestProg=prog(k); if(k.isPlayer){ camH=k.h; wrongT=0; }
}
function updateKart(k, dt){
  const N=T.N, c=k.c;
  let steer=0, gas=0, brake=0, wantDrift=false;
  const bend=k.ai?bendAt(k.idx):0;
  if(countdown<=0){
    if(k.ai){
      k.offT-=dt; if(k.offT<=0){ k.offT=rand(2,5); k.off=rand(-4,4); }
      let off=k.off;
      for(const p of pads){ const d=(p.i-k.idx+N)%N; if(d<40&&k.padSeen!==p){ k.padSeen=p; k.padAim=Math.random()<0.55; } if(d>3&&d<30&&k.padAim&&k.padSeen===p) off=p.lat; }
      for(const s of slicks){ const d=(s.i-k.idx+N)%N; if(d>1&&d<22&&Math.abs(s.lat-off)<2.8) off=s.lat+(off>=s.lat?3.2:-3.2); }   // steer around oil
      off=clamp(off,-HW+1.2,HW-1.2);
      const tp=trackPoint(k.idx+6,off,_tpA); const d=angDiff(Math.atan2(tp.x-k.x,tp.z-k.z),k.h);
      steer=clamp(d*3,-1,1); gas=1;
      if(k.item) aiUseItem(k,dt,bend);
    } else { steer=input.steer; gas=input.gas; brake=input.brake; wantDrift=input.drift; }
  }
  const offroad=Math.abs(k.lat)>HW+0.5;
  let maxS=c.speed;
  if(k.ai){
    const lead=prog(k)-prog(player);
    maxS*=k.skill*(1-Math.min(0.3,bend*0.3))*clamp(1-lead/N*0.6,0.9,1.1)*(k.isPlayer?1:DIFFS[diff].f);
  }
  // boost pads
  if(k.padCD>0) k.padCD-=dt;
  for(const p of pads) if((k.idx-p.i+N)%N<=p.len&&Math.abs(k.lat-p.lat)<p.hw){ k.boost=Math.max(k.boost,0.9); if(k.isPlayer&&!k.finished&&k.padCD<=0) sfx.pad(); k.padCD=0.4; }
  // slipstream: tuck in right behind another engine to build up a tow
  const fx=Math.sin(k.h), fz=Math.cos(k.h);
  if(countdown<=0&&!k.finished&&k.speed>c.speed*0.6&&k.boost<=0&&k.spin<=0){ let tow=false;
    for(const o of karts){ if(o===k) continue; const dx=o.x-k.x, dz=o.z-k.z, f=dx*fx+dz*fz; if(f>2&&f<15&&Math.abs(dx*fz-dz*fx)<1.7){ tow=true; break; } }
    k.draft=tow?k.draft+dt:Math.max(0,k.draft-dt*2);
    if(k.draft>1.3){ k.draft=0; k.boost=Math.max(k.boost,0.8); if(k.isPlayer){ sfx.slip(); toast('💨 Slipstream!',1.1); unlockAch('slipstream'); } }
  } else k.draft=Math.max(0,k.draft-dt*2);
  if(k.boost>0){ maxS*=1.45; k.boost-=dt; } else if(offroad) maxS*=0.5;
  if(k.inv>0) k.inv-=dt;
  if(k.shield>0) k.shield-=dt;
  if(k.spin>0){ k.spin-=dt; k.speed*=Math.max(0,1-2.5*dt); }
  else {
    if(k.boost>0) k.speed=Math.min(maxS,k.speed+c.acc*3*dt);
    else if(gas&&k.speed<maxS*gas) k.speed=Math.min(maxS*gas,k.speed+c.acc*dt);   // part of the gas (the touch joystick): up to that part of the top speed
    else if(brake) k.speed=Math.max(-9,k.speed-32*brake*dt);
    else if(gas<1) k.speed+=clamp(maxS*gas-k.speed,-7*dt,7*dt);   // coasting, to a stop or down to the speed part of the gas holds
    if(k.speed>maxS) k.speed=Math.max(maxS,k.speed-24*dt);
    // drift: the longer it lasts the stronger the mini-turbo (blue, then orange, then purple sparks)
    const drifting=wantDrift&&Math.abs(steer)>0.3&&k.speed>c.speed*0.5;
    if(drifting){ k.drift+=dt; k.driftDir=Math.sign(steer); const t=driftTier(k.drift); if(t>k.tier){ k.tier=t; if(k.isPlayer) sfx.tier(t); } }
    else { if(k.tier>0){ k.boost=Math.max(k.boost,TIER_BOOST[k.tier]); if(k.isPlayer){ sfx.turbo(k.tier); if(stats) stats.turbos++; if(k.tier>=3) unlockAch('turbo3'); } } k.drift=0; k.tier=0; }
    const turn=c.turn*(k.ai?1.35:1)*(drifting?1.4:1);
    k.h+=steer*turn*dt*clamp(Math.abs(k.speed)/8,0,1)*(k.speed<0?-1:1);
  }
  k.x+=Math.sin(k.h)*k.speed*dt; k.z+=Math.cos(k.h)*k.speed*dt;
  locate(k);
  // lap finish
  if(!k.finished&&k.lap>raceLaps){ k.finished=true; k.finishTime=raceTime; k.item=null; k.pending=0; finishOrder.push(k); if(k.isPlayer){ k.ai=true; k.skill=0.8; finishDelay=3; $('msg').textContent='FINISH!'; finishSound(k); } }
  // item boxes
  if(!k.item&&k.pending<=0&&!k.finished) for(const b of boxes) if(b.t<=0&&(b.x-k.x)**2+(b.z-k.z)**2<5){ b.t=3; b.mesh.visible=false; k.pending=k.isPlayer?1.1:0.5; k.pendItem=rollItem(k); if(k.isPlayer) sfx.pickup(); break; }
  if(k.pending>0){ k.pending-=dt; if(k.pending<=0){ k.item=k.pendItem; k.charges=k.item==='triple'?3:0; k.itemT=k.isPlayer?0:rand(0.5,1.6); if(k.isPlayer) sfx.ready(); } }
  if(!k.finished) for(let i=slicks.length-1;i>=0;i--){ const s=slicks[i]; if((s.x-k.x)**2+(s.z-k.z)**2<4.5&&k.inv<=0){ hit(k); drop(s.mesh); slicks.splice(i,1); } }
  // stuck: computer engines are put back on the track after 5 s without progress, the player after 7 s (or with R)
  if(countdown<=0&&!k.finished){ const p=prog(k); if(p>k.bestProg){ k.bestProg=p; k.stuckT=0; } else k.stuckT+=dt; if(k.stuckT>(k.ai?5:7)) resetKart(k); }
  if(k.isPlayer&&stats&&!k.finished) stats.top=Math.max(stats.top,Math.abs(k.speed));
  // visuals
  k.mesh.position.set(k.x,0,k.z); k.mesh.rotation.y=k.h;
  k.body.rotation.y = k.spin>0 ? (k.spinMax-k.spin)/k.spinMax*Math.PI*(k.spinMax>1?4:2) : (k.drift>0? k.driftDir*0.35 : k.body.rotation.y*0.8);
  k.mesh.visible = !(k.inv>0&&k.spin<=0&&Math.floor(k.inv*12)%2);
  if(k.shadowMesh) k.shadowMesh.visible = !renderer.shadowMap.enabled;
  k.shieldMesh.visible = k.shield>0 && !(k.shield<2&&Math.floor(k.shield*8)%2);
  k.wp+=k.speed*dt/0.42; k.sv+=(steer-k.sv)*Math.min(1,dt*8); animEngine(k.mesh,k.wp,k.sv,raceTime);
  const tn=gfx==='toon'; k.body.rotation.z=-k.sv*(tn?0.07:0.025)*clamp(Math.abs(k.speed)/12,0,1); k.body.position.y=tn?Math.abs(Math.sin(k.wp*0.25))*0.05:0; k.body.scale.z+=((k.boost>0&&tn?1.1:1)-k.body.scale.z)*Math.min(1,dt*8);
  const back=k.mesh.userData.len*0.42;
  if((offroad||k.drift>0)&&Math.abs(k.speed)>6){ k.dustT-=dt; if(k.dustT<=0){ k.dustT=k.tier>0?0.035:0.06; const side=(Math.random()<.5?-1:1)*0.75*c.scale;
    puff(k.x-fx*back+fz*side+rand(-.2,.2),0.35,k.z-fz*back-fx*side+rand(-.2,.2),offroad?T.def.dust:TIER_COL[k.tier],k.tier>0?1.6:0.9,offroad?1.5:(k.tier>0?0.55:0.9)); } }
  if(k.boost>0){ k.dustT-=dt; if(k.dustT<=0){ k.dustT=0.03; puff(k.x-fx*k.mesh.userData.len*0.5,0.9,k.z-fz*k.mesh.userData.len*0.5,Math.random()<.5?0xff5a1f:0xffd53d,0.6,0.8); } }
  if(k.isPlayer&&k.draft>0.3&&Math.random()<0.5){ const sd=rand(-1.5,1.5); puff(k.x+fz*sd+fx*rand(0,3),rand(0.8,2.2),k.z-fx*sd+fz*rand(0,3),0xffffff,0,0.3); }
  k.smokeT-=dt*(0.5+Math.abs(k.speed)/12);
  if(k.smokeT<=0){ k.smokeT=0.16; const s=smoke[smokeI++%smoke.length], fs=k.mesh.userData.fz; s.m.position.set(k.x+fx*fs,k.mesh.userData.fy,k.z+fz*fs); s.life=1; s.rise=2.2; s.size=gfx==='real'?1.9:1.3; s.m.visible=true; s.m.material.color.setS(k.boost>0?0xffa630:(k.tier>0?TIER_COL[k.tier]:(k.c.smoke||(gfx==='real'?0xcdcdcd:0xffffff)))); }
}
function locate(k){
  const N=T.N; let best=k.idx, bd=1e9;
  for(let o=-6;o<=12;o++){ const j=(k.idx+o+N)%N, d=(T.px[j]-k.x)**2+(T.pz[j]-k.z)**2; if(d<bd){bd=d;best=j;} }
  if(best<k.idx-N/2){ k.lap++; if(k.isPlayer) lapCross(); } else if(best>k.idx+N/2) k.lap--;
  k.idx=best;
  k.lat=(k.x-T.px[best])*T.nx[best]+(k.z-T.pz[best])*T.nz[best];
  k.fr=clamp(((k.x-T.px[best])*T.tx[best]+(k.z-T.pz[best])*T.tz[best])/T.spacing,-0.5,0.5);
  const lim=FENCE-1.4; if(Math.abs(k.lat)>lim){ const ex=k.lat-Math.sign(k.lat)*lim; k.x-=T.nx[best]*ex; k.z-=T.nz[best]*ex; k.lat-=ex; k.speed*=0.99; k.wall=0.15; if(k.isPlayer&&Math.abs(k.speed)>8) shakeT=Math.max(shakeT,0.08); }
}

/* ---------- main update ---------- */
const _tpA={}, _tpB={}, _rankArr=[];   // reused each frame to avoid GC churn
function update(dt){
  readInput();
  if(countdown>0){
    if(!player.ai){   // rocket start: when accelerate is pressed (the joystick pushed up; on a touch screen that accelerates by itself, when BRAKE is let go); a press held over from the menu does not count
      const on = autoGas() ? !input.brake : input.gas>0;
      if(!on){ startArm=true; startPress=-1; } else if(startArm&&startPress<0) startPress=countdown; }
    countdown-=dt; const n=Math.ceil(countdown-1+0.0001);
    if(n!==lastCount){ lastCount=n; if(n>0){ $('msg').textContent=n; sfx.signal(4-n); setLights(4-n); } else { $('msg').textContent='GO!'; sfx.go(player.c); setLights(4); } }
    if(countdown<=1&&countdown>0){ countdown=0; syncMusicGain(); launchStart(); setTimeout(()=>{ if($('msg').textContent==='GO!') $('msg').textContent=''; },900); }
  } else raceTime+=dt;
  // ranks
  _rankArr.length=karts.length; for(let i=0;i<karts.length;i++) _rankArr[i]=karts[i];
  _rankArr.sort((a,b)=> (a.finished&&b.finished)? a.finishTime-b.finishTime : a.finished?-1 : b.finished?1 : prog(b)-prog(a));
  for(let i=0;i<_rankArr.length;i++) _rankArr[i].rank=i+1;
  for(const k of karts) updateKart(k,dt);
  // collisions: heavier engines push lighter ones further
  for(let i=0;i<karts.length;i++) for(let j=i+1;j<karts.length;j++){ const a=karts[i], b=karts[j]; let dx=b.x-a.x, dz=b.z-a.z; const d=Math.hypot(dx,dz), md=a.rad+b.rad;
    if(d<md&&d>0.001){ const p=md-d, wa=b.mass/(a.mass+b.mass), wb=1-wa; dx/=d; dz/=d; a.x-=dx*p*wa; a.z-=dz*p*wa; b.x+=dx*p*wb; b.z+=dz*p*wb; a.speed*=1-0.03*wa; b.speed*=1-0.03*wb;
      if(((a.isPlayer&&!a.finished)||(b.isPlayer&&!b.finished))&&bumpCD<=0){ bumpCD=0.35; sfx.bump(); shakeT=Math.max(shakeT,0.12); } } }
  // boxes
  for(const b of boxes){ b.mesh.rotation.y+=dt*2; b.mesh.rotation.x+=dt; b.mesh.position.y=1.5+Math.sin(raceTime*3+b.x)*0.25; if(b.t>0){ b.t-=dt; if(b.t<=0) b.mesh.visible=true; } }
  // trucks
  for(let i=trucks.length-1;i>=0;i--){ const t=trucks[i]; t.life-=dt; t.f+=44*dt/T.spacing; const i0=Math.floor(t.f), fr=t.f-i0, a=trackPoint(i0,t.lat,_tpA), b=trackPoint(i0+1,t.lat,_tpB);
    t.x=a.x+(b.x-a.x)*fr; t.z=a.z+(b.z-a.z)*fr; t.mesh.position.set(t.x,0,t.z); t.mesh.rotation.y=Math.atan2(b.x-a.x,b.z-a.z);
    let dead=t.life<=0; for(const k of karts) if(k!==t.owner&&!k.finished&&(k.x-t.x)**2+(k.z-t.z)**2<5.5&&k.inv<=0){ hit(k); dead=true; break; }
    if(dead){ drop(t.mesh); trucks.splice(i,1); } }
  for(let i=rings.length-1;i>=0;i--){ const r=rings[i]; r.t+=dt; r.mesh.scale.setScalar(1+r.t*30); r.mesh.material.opacity=1-r.t*2; if(r.t>0.5){ drop(r.mesh); rings.splice(i,1); } }
  for(const s of smoke) if(s.life>0){ s.life-=dt*1.4; s.m.position.y+=dt*s.rise; s.m.scale.setScalar(s.size*(1+(1-s.life)*2.2)); s.m.material.opacity=Math.max(0,s.life*0.7); if(s.life<=0) s.m.visible=false; }
  engineAudio.update(dt);
  // camera: follows behind, pulls back with speed, shakes on impacts, C / Y looks back
  camH+=angDiff(player.h,camH)*Math.min(1,dt*5);
  const fx=Math.sin(camH), fz=Math.cos(camH), sp=clamp(Math.abs(player.speed)/player.c.speed,0,1.5);
  const cd=(8.5+(player.mesh.userData.len-3.8)*0.55)*[0.82,1,1.22][settings.cam]+sp*0.8, ch=4.4+(cd-8.5)*0.25;
  if(shakeT>0) shakeT-=dt; const sk=Math.max(0,shakeT)*0.9, ox=rand(-sk,sk), oy=rand(-sk,sk)*0.6;
  if(input.look&&!player.finished){ camera.position.set(player.x+fx*cd*0.75+ox,ch*0.8+oy,player.z+fz*cd*0.75); camera.lookAt(player.x-fx*6,1.6,player.z-fz*6); }
  else if(typeof shed17FinishCam==='function' && shed17FinishCam(ox,oy)){}
  else if(typeof coldyFinishCam==='function' && coldyFinishCam(ox,oy)){}
  else { camera.position.set(player.x-fx*cd+ox,ch+oy,player.z-fz*cd); camera.lookAt(player.x+fx*5,1.6,player.z+fz*5); }
  const fov=(player.boost>0?78:65)+sp*3; if(Math.abs(camera.fov-fov)>0.1){ camera.fov+=(fov-camera.fov)*Math.min(1,dt*4); camera.updateProjectionMatrix(); }
  placeSun(player.x,player.z); updateSnow(dt);
  if(flashT>0){ flashT-=dt; if(flashT<=0&&$('msg').textContent===flashMsg) $('msg').textContent=''; }
  updateExtras(dt); hud(dt);
  if(finishDelay>0){ finishDelay-=dt; if(finishDelay<=0) showResults(); }
}

