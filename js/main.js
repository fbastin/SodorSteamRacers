// Sodor Steam Racers · game loop, frame rate and automatic quality, start-up
'use strict';
/* ---------- loop ---------- */
let last=performance.now(), drawnAt=0;   // drawnAt: when the view was last drawn
/* ---------- frame rate: an optional counter, and automatic quality (Options → Auto quality) ----------
   While racing, the average frame rate is measured over 3 s. Under 50 frames a second the graphics go down one step
   (effects off, then quality High → Medium → Low) and the next 3 s show whether that helped. A step that does not help
   is undone and the automatic changes stop for the session: the limit is then elsewhere, or it is the screen's own rate. */
const PERF = { ct:0, cn:0, wt:0, wn:0, settle:0, step:null, before:0, stuck:false, prev:0 };
function lowerStep(){
  if(settings.fx) return { label:'effects off', apply(){ settings.fx=false; }, undo(){ settings.fx=true; } };
  const from=settings.quality, to={high:'medium', medium:'low'}[from]; if(!to) return null;
  const set=q=>{ settings.quality=q; applyQuality(); applyTone(); };
  return { label:'quality '+to[0].toUpperCase()+to.slice(1), apply(){ set(to); }, undo(){ set(from); } };
}
function perfTick(ms){
  PERF.ct+=ms; PERF.cn++;
  if(PERF.ct>=500){ const el=$('fps'); el.hidden=!settings.fpsShow; if(settings.fpsShow) el.textContent=Math.round(1000*PERF.cn/PERF.ct)+' fps'; PERF.ct=PERF.cn=0; }
  if(!settings.autoQ || PERF.stuck || state!=='race' || paused || countdown>0 || !player || player.finished){ PERF.wt=PERF.wn=0; return; }
  const spike = ms>250 && PERF.prev<100; PERF.prev=ms;
  if(spike) return;   // a lone hitch (a tab switch, a shader compiling) says nothing about the steady rate; a run of slow frames does
  if(PERF.settle>0){ PERF.settle-=ms; return; }
  PERF.wt+=ms; PERF.wn++; if(PERF.wt<3000) return;
  const fps=1000*PERF.wn/PERF.wt; PERF.wt=PERF.wn=0;
  if(PERF.step){ const s=PERF.step; PERF.step=null;
    if(fps < PERF.before*1.08){ s.undo(); PERF.stuck=true; saveSettings(); return; } }
  if(fps>=50) return;
  const s=lowerStep(); if(!s){ PERF.stuck=true; return; }
  PERF.step=s; PERF.before=fps; PERF.settle=1500; s.apply(); saveSettings();
  toast('<small>Graphics lowered for a smoother race: '+s.label+' · change it in Options</small>',4);
}
function frame(now){
  requestAnimationFrame(frame);
  pollPad();
  const elapsed=Math.max(0,now-last);
  perfTick(elapsed);
  const dt=Math.min(0.05,elapsed/1000); last=now;
  if(state==='race'&&paused&&now-drawnAt<200) return;   // paused, the race stands still: drawn 5 times a second rather than at every frame, so a phone stays cool and a laptop quiet
  if(state!=='race'&&($('gallery').style.display==='flex'||(typeof galView!=='undefined'&&galView))) return;   // behind the opaque gallery / 360° viewer: keep GPU/CPU free and never fight rendering
  if(state==='race'){ if(!paused) update(dt); }
  else if(previewEngine){ const a=now/2500   /* menu camera: around the engine; higher and slower on the track screen */, p=previewEngine.position; if(camera.fov!==50){ camera.fov=50; camera.updateProjectionMatrix(); } const wide=menuStep==='track', pr=wide?38:5.5+previewEngine.userData.len*0.65, aa=wide?a*0.4:a; camera.position.set(p.x+Math.sin(aa)*pr,wide?20:3.2,p.z+Math.cos(aa)*pr); camera.lookAt(p.x,menuStep==='engine'?0.9:wide?-6:1.9,p.z); placeSun(p.x,p.z); updateSnow(dt); animEngine(previewEngine,now/300,Math.sin(now/900),now/1000); }
  if(T&&T.anim&&!(state==='race'&&paused)) for(const f of T.anim) f(dt,now/1000);
  renderView(); drawnAt=now;
}
addEventListener('resize',()=>{ drawnAt=0; });   // a new size clears the picture: drawn again at the next frame
markShared(); initClouds(); buildMenu(); toMenu(); requestAnimationFrame(frame);
