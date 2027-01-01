// Sodor Steam Racers · sound: mixer, synthesis, whistles, sound effects, engine chuffs, ambience
'use strict';
/* ---------- audio: mixer, synthesised sound effects, ambience and music ---------- */
let AC=null, noiseBuf=null, musicGain=null, sfxGain=null, musicTimer=0, musicStep=0, musicNextT=0;
let musicOn=true; try{ if(localStorage.getItem('ssr_music')==='off') musicOn=false; }catch(e){}
let audioClock=null;   // only set by offline tests; the game uses the audio context clock
const tnow = () => audioClock!==null ? audioClock : AC.currentTime;
const BUS = {};
const m2f = m => 440 * Math.pow(2, (m - 69) / 12);
let shaperCurve = null, whistleCurve = null;
function setupMixer(){
  const sr=AC.sampleRate;
  noiseBuf=AC.createBuffer(1,sr*2,sr); { const d=noiseBuf.getChannelData(0); for(let i=0;i<d.length;i++) d[i]=Math.random()*2-1; }
  const ir=AC.createBuffer(2,Math.floor(sr*2.4),sr);   // a generated room for the reverb
  for(let c=0;c<2;c++){ const d=ir.getChannelData(c), n=d.length; for(let i=0;i<n;i++) d[i]=(Math.random()*2-1)*Math.pow(1-i/n,3.5)*Math.min(1,i/(sr*0.008)); }
  BUS.comp=AC.createDynamicsCompressor(); BUS.comp.threshold.value=-16; BUS.comp.knee.value=12; BUS.comp.ratio.value=4; BUS.comp.attack.value=0.004; BUS.comp.release.value=0.22;
  BUS.out=AC.createGain(); BUS.out.gain.value=0.95; BUS.comp.connect(BUS.out); BUS.out.connect(AC.destination);
  BUS.rev=AC.createConvolver(); BUS.rev.buffer=ir; BUS.revOut=AC.createGain(); BUS.revOut.gain.value=0.7; BUS.rev.connect(BUS.revOut); BUS.revOut.connect(BUS.comp);
  BUS.musicIn=AC.createGain(); musicGain=AC.createGain(); musicGain.gain.value=musicOn?settings.musicVol:0; BUS.duck=AC.createGain();
  BUS.musicIn.connect(musicGain); musicGain.connect(BUS.duck); BUS.duck.connect(BUS.comp);
  BUS.musicSend=AC.createGain(); BUS.musicSend.gain.value=0.2; BUS.duck.connect(BUS.musicSend); BUS.musicSend.connect(BUS.rev);
  BUS.recVol=AC.createGain(); BUS.recVol.gain.value=musicGain.gain.value; BUS.recDuck=AC.createGain(); BUS.recVol.connect(BUS.recDuck); BUS.recDuck.connect(BUS.comp);   // the recorded menu theme: same volume & ducking, no added reverb (it is already mixed)
  BUS.dIn=AC.createGain(); BUS.delay=AC.createDelay(1.5); BUS.delay.delayTime.value=0.33; BUS.dLp=AC.createBiquadFilter(); BUS.dLp.type='lowpass'; BUS.dLp.frequency.value=2400;
  BUS.dFb=AC.createGain(); BUS.dFb.gain.value=0.28; BUS.dOut=AC.createGain(); BUS.dOut.gain.value=0.3;
  BUS.dIn.connect(BUS.delay); BUS.delay.connect(BUS.dLp); BUS.dLp.connect(BUS.dFb); BUS.dFb.connect(BUS.delay); BUS.dLp.connect(BUS.dOut); BUS.dOut.connect(BUS.musicIn);
  sfxGain=AC.createGain(); sfxGain.gain.value=settings.sfxVol; sfxGain.connect(BUS.comp);
  BUS.sfxWet=AC.createGain(); BUS.sfxWet.gain.value=settings.sfxVol; BUS.sfxWet.connect(BUS.rev);
  BUS.amb=AC.createGain(); BUS.amb.gain.value=0; BUS.amb.connect(sfxGain);
  BUS.ambWet=AC.createGain(); BUS.ambWet.gain.value=0; BUS.ambWet.connect(BUS.sfxWet);
  shaperCurve=new Float32Array(1024); for(let i=0;i<1024;i++){ const x=i/511.5-1; shaperCurve[i]=Math.tanh(2.6*x); }
  whistleCurve=new Float32Array(1024); for(let i=0;i<1024;i++){ const x=i/511.5-1; whistleCurve[i]=Math.tanh(1.45*x)/Math.tanh(1.45); }
}
function applyVolumes(){ if(!AC) return; const t=tnow(); sfxGain.gain.setTargetAtTime(settings.sfxVol,t,0.03); BUS.sfxWet.gain.setTargetAtTime(settings.sfxVol,t,0.03); syncMusicGain(); }
function duckMusic(amount,sec){ if(!AC) return; const t=tnow(); for(const g of [BUS.duck.gain, BUS.recDuck.gain]){ g.cancelScheduledValues(t); g.setTargetAtTime(1-amount,t,0.03); g.setTargetAtTime(1,t+sec,0.3); } }
function syncMusicGain(){
  if(AC && musicGain){
    const t=tnow(), active = musicOn && !paused && !(state==='race' && countdown>0), av = paused ? 0 : (state==='menu' ? 0.6 : 0.85);
    musicGain.gain.setTargetAtTime(active ? settings.musicVol : 0, t, 0.015); BUS.recVol.gain.setTargetAtTime(active ? settings.musicVol : 0, t, 0.015);
    BUS.amb.gain.setTargetAtTime(av, t, 0.25); BUS.ambWet.gain.setTargetAtTime(av, t, 0.25);
  }
  if($('musicBtn')) $('musicBtn').innerHTML = (musicOn ? '🎵' : '🔇') + '<span class="mlabel"> Music: ' + (musicOn ? 'On' : 'Off') + '</span><span class="key"> (M)</span>';
}
function setMusic(v){
  musicOn = v==='on' || v===true;
  try{ localStorage.setItem('ssr_music', musicOn ? 'on' : 'off'); }catch(e){}
  if(musicOn) initAudio();
  syncMusicGain();
  if(window.refreshMenu) refreshMenu();
}
function toggleMusic(){ setMusic(!musicOn); }

/* building blocks: an envelope, a tone, a filtered noise burst */
function amp(t,peak,a,h,d,dest){ const g=AC.createGain(), p=Math.max(peak,1e-4); g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(p,t+a); g.gain.setValueAtTime(p,t+a+h); g.gain.exponentialRampToValueAtTime(1e-4,t+a+h+d); g.connect(dest); return g; }
function tone(t,type,f,peak,a,h,d,dest,o={}){   // o: from (start pitch), glide, f2 (end pitch), glide2, holdAt, vib (Hz), vibDepth, vibDelay, detune
  const end=t+a+h+d+0.05, os=AC.createOscillator(); os.type=type;
  os.frequency.setValueAtTime(o.from||f,t); if(o.from) os.frequency.exponentialRampToValueAtTime(f,t+(o.glide||0.08));
  if(o.f2){ if(o.holdAt) os.frequency.setValueAtTime(f,Math.max(t+(o.glide||0.08),o.holdAt)); os.frequency.exponentialRampToValueAtTime(o.f2,t+(o.glide2||a+h+d)); }
  if(o.detune) os.detune.value=o.detune;
  if(o.vib){ const l=AC.createOscillator(), lg=AC.createGain(), dep=f*(o.vibDepth||0.005); l.frequency.value=o.vib;
    if(o.vibDelay){ lg.gain.setValueAtTime(0,t); lg.gain.linearRampToValueAtTime(dep,t+o.vibDelay+0.12); } else lg.gain.value=dep;
    l.connect(lg); lg.connect(os.frequency); l.start(t); l.stop(end); }
  os.connect(amp(t,peak,a,h,d,dest)); os.start(t); os.stop(end); return os;
}
function noiseHit(t,peak,a,h,d,dest,o={}){   // o: type, f, q, f2 (filter sweep)
  const s=AC.createBufferSource(), fl=AC.createBiquadFilter(); s.buffer=noiseBuf; s.loop=true;
  fl.type=o.type||'bandpass'; fl.frequency.setValueAtTime(o.f||1000,t); if(o.f2) fl.frequency.exponentialRampToValueAtTime(o.f2,t+a+h+d); fl.Q.value=o.q||1;
  s.connect(fl); fl.connect(amp(t,peak,a,h,d,dest)); s.start(t,Math.random()*1.5); s.stop(t+a+h+d+0.05); return fl;
}
function filt(type,f,dest,q=0.7){ const fl=AC.createBiquadFilter(); fl.type=type; fl.frequency.value=f; fl.Q.value=q; fl.connect(dest); return fl; }
function wet(node,amt,dest=BUS.sfxWet){ const g=AC.createGain(); g.gain.value=amt; node.connect(g); g.connect(dest); }
function dsend(node,amt){ const g=AC.createGain(); g.gain.value=amt; node.connect(g); g.connect(BUS.dIn); }
function panned(p,dest){ const g=AC.createGain(); if(AC.createStereoPanner){ const sp=AC.createStereoPanner(); sp.pan.value=clamp(p,-1,1); g.connect(sp); sp.connect(dest); } else g.connect(dest); return g; }
function spot(x,z,range=70){   // input for a sound made at (x,z): quieter with distance, panned left or right of the camera
  if(!AC) return null; if(!player) return sfxGain;
  const dx=x-camera.position.x, dz=z-camera.position.z, d=Math.hypot(dx,dz); if(d>range) return null;
  const fx=Math.sin(camH), fz=Math.cos(camH), g=panned((dx*-fz+dz*fx)/(d+4),sfxGain); g.gain.value=Math.pow(1-d/range,1.6); return g;
}
const atK = k => k.isPlayer ? sfxGain : spot(k.x,k.z);
function bell(t,f,peak,dest,dec=1.2){   // FM bell
  const c=AC.createOscillator(), m=AC.createOscillator(), mg=AC.createGain(); c.frequency.value=f; m.frequency.value=f*3.5;
  mg.gain.setValueAtTime(f*2.2,t); mg.gain.exponentialRampToValueAtTime(f*0.04,t+dec); m.connect(mg); mg.connect(c.frequency);
  c.connect(amp(t,peak,0.002,0,dec,dest)); c.start(t); m.start(t); c.stop(t+dec+0.1); m.stop(t+dec+0.1);
}
function clang(t,f,peak,dest,dec=0.6){ for(const r of [1,2.76,5.4,8.93]) tone(t,'sine',f*r,peak/(r*0.7+0.3),0.001,0,dec/(1+r*0.2),dest); }
function thump(t,peak,dest,f=150,dec=0.25){ tone(t,'sine',f,peak,0.002,0,dec,dest,{f2:f*0.3,glide2:dec*0.6}); }

/* whistles: physically-inspired acoustic voices modelled on classic British steam whistles, tram bell & diesel/electric horns */
const VOICE = {
  Thomas: { pipes:[[1397,1],[1665,0.40]], pat:[[0,0.22],[0.34,0.42]], scoop:0.91, glide:0.065, edge:0.025, hiss:0.022, vib:5.5, vibD:0.004 },
  Percy:  { pipes:[[2350,0.72]], pat:[[0,0.18],[0.33,0.34]], scoop:0.92, glide:0.055, edge:0.018, hiss:0.020, vib:6.0, vibD:0.0035 },
  Nia:    { pipes:[[1480,0.90],[1865,0.48]], pat:[[0,0.20],[0.32,0.36]], scoop:0.91, glide:0.06, edge:0.025, hiss:0.022, vib:5.8, vibD:0.0045 },
  James:  { pipes:[[783,1],[1112,0.88]], pat:[[0,0.28],[0.46,0.38]], scoop:0.92, glide:0.065, edge:0.040, hiss:0.026, vib:5.4, vibD:0.004 },
  Gordon: { pipes:[[522,0.90],[930,1]], pat:[[0,0.36],[0.54,0.50]], scoop:0.89, glide:0.085, edge:0.032, hiss:0.034, vib:4.8, vibD:0.0045 },
  Henry:  { pipes:[[933,1]], pat:[[0,0.26],[0.46,0.40]], scoop:0.90, glide:0.08, edge:0.022, hiss:0.024, vib:5.0, vibD:0.004 },
  Emily:  { pipes:[[1045,1]], pat:[[0,0.26],[0.44,0.38]], scoop:0.82, glide:0.075, edge:0.038, hiss:0.022, vib:5.3, vibD:0.004, surge:1.38 },
  Edward: { pipes:[[1174,0.95]], pat:[[0,0.28],[0.46,0.50]], scoop:0.91, glide:0.105, edge:0.028, hiss:0.020, vib:5.2, vibD:0.005 },
  Rosie:  { pipes:[[2792,0.48],[3330,0.75]], pat:[[0,0.62]], scoop:0.93, glide:0.055, edge:0.015, hiss:0.018, vib:6.2, vibD:0.0035 },
  Lady:   { pipes:[[1568,0.55],[1976,0.42],[2349,0.32]], pat:[[0,0.20],[0.30,0.60]], scoop:0.93, glide:0.06, edge:0.018, hiss:0.018, vib:5.8, vibD:0.004, sparkle:[2637,3136,3951,5274] },
  Rebecca:{ pipes:[[1047,0.85],[1319,0.60]], pat:[[0,0.16],[0.24,0.16],[0.48,0.46]], scoop:0.90, glide:0.07, edge:0.026, hiss:0.024, vib:5.4, vibD:0.004 },
  Duck:   { pipes:[[1568,1],[1865,0.18]], pat:[[0,0.40],[0.56,0.18]], scoop:0.87, glide:0.09, edge:0.034, hiss:0.022, vib:5.6, vibD:0.004 },
  Oliver: { pipes:[[1760,0.9],[2093,0.16]], pat:[[0,0.14],[0.24,0.56]], scoop:0.84, glide:0.13, edge:0.03, hiss:0.021, vib:5.9, vibD:0.0045 },
  Donald: { pipes:[[1319,0.95],[1568,0.24]], pat:[[0,0.34],[0.48,0.38]], scoop:0.87, glide:0.085, edge:0.036, hiss:0.025, vib:5.2, vibD:0.0045 },
  Douglas:{ pipes:[[1245,0.95],[1480,0.26]], pat:[[0,0.28],[0.42,0.44]], scoop:0.87, glide:0.085, edge:0.034, hiss:0.025, vib:5.1, vibD:0.0045 },
  Bill:   { pipes:[[1976,0.78],[2349,0.39]], pat:[[0,0.14],[0.22,0.14],[0.44,0.34]], scoop:0.91, glide:0.055, edge:0.022, hiss:0.020, vib:6.1, vibD:0.004 },
  Ben:    { pipes:[[1865,0.77],[2217,0.40]], pat:[[0,0.16],[0.24,0.30],[0.62,0.14]], scoop:0.90, glide:0.06, edge:0.022, hiss:0.020, vib:6.2, vibD:0.004 },
  Cheston:{ pipes:[[1319,0.62],[1568,0.50],[1865,0.42]], pat:[[0,0.18],[0.28,0.52]], scoop:0.86, glide:0.09, edge:0.032, hiss:0.028, vib:6.4, vibD:0.0055 },
  'Chuff Captain':{ pipes:[[415,0.76],[587,0.70]], pat:[[0,0.34],[0.50,0.58]], scoop:0.85, glide:0.11, edge:0.046, hiss:0.038, vib:4.4, vibD:0.006 },
  Spencer:{ pipes:[[622,0.88],[784,0.62]], pat:[[0,0.38],[0.52,0.48]], scoop:0.90, glide:0.08, edge:0.032, hiss:0.028, vib:4.6, vibD:0.0045 },
  Hiro:   { pipes:[[440,0.92],[554,0.52]], pat:[[0,0.36],[0.50,0.62]], scoop:0.86, glide:0.10, edge:0.028, hiss:0.032, vib:4.3, vibD:0.005 },
  Toby:   { bell:true, pat:[[0,0.22],[0.36,0.22]] },
  Diesel: { horn:[[259,1],[385,0.65]], pat:[[0,0.54]], lp:1150, formant:680, vib:3.6 },
  Mavis:  { horn:[[349,0.92],[440,0.68]], pat:[[0,0.18],[0.27,0.40]], lp:1650, formant:880, vib:4.0 },
  Salty:  { horn:[[196,0.98],[247,0.72]], pat:[[0,0.28],[0.42,0.44]], lp:1020, formant:560, vib:3.4 },
  Kana:   { horn:[[554,1],[740,0.86]], pat:[[0,0.16],[0.25,0.36]], bright:true, lp:3400, vib:4.2 },
  'Flying Scotsman':{ pipes:[[587,0.92],[880,0.68]], pat:[[0,0.34],[0.50,0.52]], scoop:0.90, glide:0.08, edge:0.030, hiss:0.028, vib:4.7, vibD:0.0045 },
  Murdoch:{ pipes:[[392,0.95],[523,0.62]], pat:[[0,0.40],[0.56,0.56]], scoop:0.86, glide:0.10, edge:0.036, hiss:0.036, vib:4.2, vibD:0.005 },
  Stepney:{ pipes:[[1760,0.88],[2217,0.34]], pat:[[0,0.18],[0.28,0.32]], scoop:0.92, glide:0.055, edge:0.020, hiss:0.018, vib:6.0, vibD:0.004 },
  Stanley:{ pipes:[[1047,0.90],[1319,0.52]], pat:[[0,0.24],[0.38,0.40]], scoop:0.90, glide:0.07, edge:0.026, hiss:0.022, vib:5.4, vibD:0.004 },
  Charlie:{ pipes:[[1865,0.85],[2489,0.42]], pat:[[0,0.14],[0.22,0.14],[0.42,0.30]], scoop:0.93, glide:0.05, edge:0.020, hiss:0.018, vib:6.3, vibD:0.004 },
  Whiff:  { pipes:[[1397,0.86],[1760,0.42]], pat:[[0,0.20],[0.34,0.36]], scoop:0.89, glide:0.07, edge:0.024, hiss:0.020, vib:5.6, vibD:0.004 },
  Harvey: { pipes:[[880,0.90],[1175,0.50]], pat:[[0,0.26],[0.42,0.42]], scoop:0.88, glide:0.08, edge:0.028, hiss:0.024, vib:5.0, vibD:0.0045 },
  Daisy:  { horn:[[330,0.95],[415,0.72]], pat:[[0,0.20],[0.30,0.38]], lp:1500, formant:820, vib:3.8 },
  Skarloey:{ pipes:[[2093,0.82],[2637,0.36]], pat:[[0,0.18],[0.30,0.32]], scoop:0.92, glide:0.05, edge:0.018, hiss:0.016, vib:6.2, vibD:0.0035 },
  Rheneas:{ pipes:[[1976,0.82],[2489,0.34]], pat:[[0,0.22],[0.34,0.34]], scoop:0.91, glide:0.055, edge:0.018, hiss:0.016, vib:6.1, vibD:0.0035 },
  'Sir Handel':{ pipes:[[1568,0.88],[1976,0.44]], pat:[[0,0.24],[0.38,0.36]], scoop:0.91, glide:0.06, edge:0.024, hiss:0.018, vib:5.8, vibD:0.004 },
  'Peter Sam':{ pipes:[[1661,0.86],[2093,0.40]], pat:[[0,0.16],[0.26,0.34]], scoop:0.92, glide:0.05, edge:0.020, hiss:0.016, vib:6.0, vibD:0.004 },
  Rusty:  { horn:[[440,0.92],[554,0.62]], pat:[[0,0.16],[0.26,0.32]], lp:1850, formant:920, vib:4.2 },
  Duncan: { pipes:[[1319,0.90],[1568,0.48]], pat:[[0,0.22],[0.34,0.36]], scoop:0.88, glide:0.075, edge:0.034, hiss:0.022, vib:5.5, vibD:0.0045 },
  'Diesel 10':{ horn:[[147,1],[208,0.80]], pat:[[0,0.42],[0.54,0.52]], lp:880, formant:460, vib:3.2 },
  Molly:  { pipes:[[932,0.92],[1175,0.56]], pat:[[0,0.28],[0.44,0.42]], scoop:0.90, glide:0.08, edge:0.024, hiss:0.022, vib:5.2, vibD:0.0045 },
  Neville:{ pipes:[[1865,0.88],[2217,0.18]], pat:[[0,0.16],[0.26,0.54]], scoop:0.84, glide:0.12, edge:0.028, hiss:0.021, vib:5.9, vibD:0.0045 },
  Timothy:{ pipes:[[988,0.70],[1047,0.55],[1397,0.38]], pat:[[0,0.28],[0.46,0.62]], scoop:0.84, glide:0.12, edge:0.042, hiss:0.035, vib:6.8, vibD:0.007 },
  ONE:    { pipes:[[1108,0.82],[1174,0.68],[1568,0.42]], pat:[[0,0.26],[0.38,0.64]], scoop:0.80, glide:0.13, edge:0.055, hiss:0.040, vib:7.4, vibD:0.011 },
  Robert: { pipes:[[1319,0.88],[1568,0.44]], pat:[[0,0.22],[0.36,0.48]], scoop:0.86, glide:0.11, edge:0.026, hiss:0.024, vib:5.6, vibD:0.0055 },
  Angus:  { pipes:[[698,0.92],[988,0.60]], pat:[[0,0.14],[0.20,0.14],[0.40,0.44]], scoop:0.83, glide:0.095, edge:0.044, hiss:0.030, vib:6.6, vibD:0.0065 },
};
function tramBell(t,vol,dest,wetAmt){
  const fl=filt('lowpass',6200,dest); if(wetAmt>0) wet(fl,wetAmt);
  noiseHit(t,0.022*vol,0.001,0.002,0.014,fl,{f:2400,q:2.5});
  for(const [f,w,dec] of [[1591,0.09,0.45],[2565,0.22,0.65],[3029,0.28,0.72],[3828,0.88,0.92],[3889,0.74,0.88],[5355,0.16,0.45]]){
    tone(t,'sine',f,0.078*w*vol,0.0015,0,dec,fl);
  }
}
function hornBlast(t,len,v,vol,dest,wetAmt){
  const fl0=filt('lowpass',v.lp||1150,dest,v.bright?1.0:1.2); if(wetAmt>0) wet(fl0,wetAmt);
  let fl=v.bright?fl0:filt('lowpass',(v.lp||1150)*1.15,fl0,0.9);
  if(v.formant){ const pk=AC.createBiquadFilter(); pk.type='peaking'; pk.frequency.value=v.formant; pk.Q.value=1.5; pk.gain.value=5; pk.connect(fl); fl=pk; }
  let pipeOut=fl; if(AC.createWaveShaper){ const ws=AC.createWaveShaper(); ws.curve=whistleCurve||shaperCurve; ws.connect(fl); pipeOut=ws; }
  noiseHit(t,0.028*vol,0.004,0.01,0.04,fl,{f:v.bright?2200:850,q:1.2});
  const a=v.bright?0.015:0.032, d=0.13, holdAt=t+a+len, g=v.bright?0.03:0.045;
  for(const [f,w] of v.horn){
    const from=f*(v.bright?0.97:0.94), f2=f*(v.bright?0.985:0.96);
    tone(t,'sawtooth',f,0.068*w*vol,a,len,d,pipeOut,{from,glide:g,f2,holdAt,vib:v.vib,vibDepth:v.bright?0.002:0.006,vibDelay:0.04});
    tone(t,v.bright?'triangle':'square',f*1.003,(v.bright?0.04:0.034)*w*vol,a,len,d,pipeOut,{from:from*1.003,glide:g,f2:f2*1.003,holdAt});
    if(v.bright) tone(t,'sine',f*2,0.014*w*vol,a,len,d*0.9,pipeOut,{from:from*2,glide:g,f2:f2*2,holdAt});
  }
}
function steamBlast(t,len,v,vol,dest,wetAmt){
  const maxF=Math.max(...v.pipes.map(p=>p[0])), minF=Math.min(...v.pipes.map(p=>p[0]));
  const fl=filt('lowpass',clamp(maxF*3.0,3200,5600),dest); if(wetAmt>0) wet(fl,wetAmt);
  const envG=AC.createGain(); envG.gain.setValueAtTime(v.surge||1.12,t); envG.gain.exponentialRampToValueAtTime(1,t+0.09); envG.connect(fl);
  const a=minF>1500?0.026:0.038, d=minF<700?0.16:0.125, holdAt=t+a+len, h=v.hiss||0.024;
  noiseHit(t,h*2.4*vol,0.005,0.015,0.075,fl,{f:clamp(minF*1.35,900,3200),q:1.5});
  noiseHit(t,h*0.70*vol,0.02,len,d*0.8,fl,{f:clamp(maxF*1.8,1600,4200),q:1.1});
  for(const [f,w] of v.pipes){
    const eq=f<750?1.18:f>2000?0.72:1.0, g0=0.105*w*eq*vol, from=f*(v.scoop||0.91), f2=f*0.975, gl=v.glide||0.07;
    tone(t,'sine',f,g0,a,len,d,envG,{from,glide:gl,f2,holdAt,vib:v.vib||5.5,vibDepth:v.vibD||0.004,vibDelay:0.05});
    tone(t,'triangle',f*2,g0*(v.edge||0.025),a,len,d*0.9,envG,{from:from*2,glide:gl,f2:f2*2,holdAt});
    if(f*3<5200) tone(t,'sine',f*3,g0*(v.edge||0.025)*0.65,a,len,d*0.85,envG,{from:from*3,glide:gl,f2:f2*3,holdAt});
    noiseHit(t,g0*0.32,a,len,d*0.9,fl,{f,q:14});
  }
}
function engineWhistle(c,o={}){
  if(!AC||!c) return; const v=VOICE[c.name]||VOICE.James, t0=tnow()+0.01, dest=o.dest||sfxGain, vol=o.vol||1, pat=o.pattern||v.pat||[[0,0.55]];
  const wetAmt=(!o.dest||o.dest===sfxGain)?(v.bell?0.22:0.15)*vol:0.05*vol;
  for(const [st,len] of pat){ const t=t0+st;
    if(v.bell){ tramBell(t,vol,dest,wetAmt); if(len>=0.16) tramBell(t+Math.min(0.16,len*0.65),vol*0.85,dest,wetAmt*0.8); }
    else if(v.horn) hornBlast(t,len,v,vol,dest,wetAmt);
    else steamBlast(t,len,v,vol,dest,wetAmt);
  }
  if(v.sparkle){ const d=filt('highpass',1800,dest); if(wetAmt>0) wet(d,wetAmt*1.6); v.sparkle.forEach((f,i)=>bell(t0+0.06+i*0.09,f,0.022*vol,d,0.8)); }   // Lady: a shimmer of little bells over the whistle
  if(!o.dest||o.dest===sfxGain) duckMusic(0.35,pat[pat.length-1][0]+pat[pat.length-1][1]+0.2);
}
/* sound effects (an optional destination places the sound in the scene) */
const sfx = {
  click(){ if(!AC) return; const t=tnow(); tone(t,'sine',1250,0.05,0.002,0,0.05,sfxGain,{f2:850}); },
  select(c){ engineWhistle(c,{pattern:[[0,0.28]],vol:0.7}); },
  signal(n){ if(!AC) return; const t=tnow(); thump(t,0.25,sfxGain,120,0.16); noiseHit(t,0.1,0.001,0,0.05,sfxGain,{type:'lowpass',f:900}); bell(t+0.02,n>=3?1046:880,0.12,sfxGain,0.5); },
  go(c){ engineWhistle(c,{pattern:[[0,0.22],[0.3,0.6]]}); },
  rocket(){ if(!AC) return; const t=tnow(); noiseHit(t,0.32,0.01,0.1,0.6,sfxGain,{f:300,f2:3500,q:0.8}); tone(t,'sawtooth',110,0.05,0.01,0.1,0.5,filt('lowpass',1500,sfxGain),{f2:440}); },
  stall(){ if(!AC) return; const t=tnow(); for(let i=0;i<4;i++) noiseHit(t+i*0.14,0.18/(i+1),0.004,0,0.09,sfxGain,{type:'lowpass',f:500}); tone(t,'sawtooth',95,0.07,0.01,0.1,0.45,filt('lowpass',700,sfxGain),{f2:40}); },
  boost(d=sfxGain){ if(!AC||!d) return; const t=tnow(); noiseHit(t,0.3,0.02,0.15,0.55,d,{f:250,f2:2800,q:0.9});
    for(let i=0;i<7;i++) noiseHit(t+0.05+Math.random()*0.5,0.07,0.001,0,0.03,d,{type:'highpass',f:3000}); tone(t,'sawtooth',160,0.05,0.02,0.1,0.5,filt('lowpass',1400,d),{f2:520}); },
  pad(){ if(!AC) return; const t=tnow(); noiseHit(t,0.2,0.01,0.05,0.35,sfxGain,{f:900,f2:5000,q:2}); tone(t,'sine',500,0.06,0.01,0.05,0.25,sfxGain,{f2:1500}); },
  tier(n){ if(!AC) return; bell(tnow(),[0,1319,1760,2349][n]||2349,0.08,sfxGain,0.35); },
  turbo(n){ if(!AC) return; const t=tnow(); noiseHit(t,0.18+0.05*n,0.005,0.05,0.35+0.1*n,sfxGain,{f:400,f2:2600+700*n,q:0.9}); thump(t,0.18,sfxGain,200,0.12); },
  slip(){ if(!AC) return; noiseHit(tnow(),0.16,0.25,0.1,0.45,sfxGain,{f:700,f2:2200,q:0.7}); },
  pickup(){ if(!AC) return; const t=tnow(); [1568,1976,2349].forEach((f,i)=>bell(t+i*0.055,f,0.06,sfxGain,0.4)); },
  roll(i){ if(!AC) return; tone(tnow(),'square',700+(i*7%5)*130,0.02,0.001,0,0.03,filt('lowpass',3000,sfxGain)); },
  ready(){ if(!AC) return; const t=tnow(); bell(t,2093,0.09,sfxGain,0.6); bell(t+0.08,2637,0.07,sfxGain,0.6); },
  hit(d=sfxGain,v=1){ if(!AC||!d) return; const t=tnow(); thump(t,0.35*v,d,140,0.3); clang(t,330,0.1*v,d,0.7); noiseHit(t+0.02,0.12*v,0.01,0.2,0.7,d,{type:'highpass',f:2500}); if(d===sfxGain) duckMusic(0.4,0.6); },
  bump(v=1){ if(!AC) return; const t=tnow(); thump(t,0.3*v,sfxGain,110,0.14); noiseHit(t,0.12*v,0.002,0,0.08,sfxGain,{type:'lowpass',f:450}); },
  oil(d=sfxGain){ if(!AC||!d) return; const t=tnow(); noiseHit(t,0.2,0.005,0,0.25,d,{type:'lowpass',f:600}); tone(t,'sine',320,0.12,0.005,0,0.2,d,{f2:110}); },
  truck(d=sfxGain){ if(!AC||!d) return; const t=tnow(); clang(t,520,0.07,d,0.5); noiseHit(t,0.12,0.05,0.5,0.4,d,{type:'lowpass',f:220}); },
  shield(){ if(!AC) return; const t=tnow(); [1047,1319,1568].forEach((f,i)=>tone(t+i*0.04,'sine',f,0.045,0.12,0.25,0.6,sfxGain,{vib:7,vibDepth:0.01})); noiseHit(t,0.04,0.2,0.2,0.4,sfxGain,{type:'highpass',f:6000}); },
  shieldPop(){ if(!AC) return; const t=tnow(); tone(t,'sine',2637,0.08,0.001,0,0.25,sfxGain); tone(t,'sine',3951,0.05,0.001,0,0.18,sfxGain); noiseHit(t,0.12,0.001,0,0.12,sfxGain,{type:'highpass',f:4000}); },
  alarm(){ if(!AC) return; const t=tnow(); for(let i=0;i<6;i++) bell(t+i*0.22,i%2?740:880,0.09,sfxGain,0.25); },
  sent(){ if(!AC) return; const t=tnow(); noiseHit(t,0.12,0.05,0.05,0.3,sfxGain,{f:600,f2:4000,q:1.5}); bell(t+0.15,1175,0.08,sfxGain,0.5); },
  lap(){ if(!AC) return; const t=tnow(); bell(t,1175,0.11,sfxGain,1); bell(t+0.32,1175,0.1,sfxGain,1); },
  finalLap(){ if(!AC) return; const t=tnow(); for(let i=0;i<3;i++) bell(t+i*0.2,1397,0.11,sfxGain,0.8); },
  reset(){ if(!AC) return; tone(tnow(),'sine',300,0.08,0.01,0,0.25,sfxGain,{f2:700}); },
  cheer(){ if(!AC) return; const t=tnow(); noiseHit(t,0.1,0.4,1.2,1.2,sfxGain,{f:1400,q:0.6});
    for(let i=0;i<70;i++) noiseHit(t+Math.random()*2.2,0.06,0.001,0,0.012,panned(rand(-0.8,0.8),sfxGain),{f:rand(1200,3200),q:2}); },
};
/* steam engine exhaust and rail-joint clatter */
function chuff(t,acc,k,sp,d=sfxGain,v=1){
  const base=k.c.scale>1.02?520:k.c.scale<0.96?760:640, dur=clamp(0.26-sp*0.15,0.07,0.26), vol=(acc?0.16:0.11)*(0.6+0.4*Math.min(1,sp))*v*(k.c.tram?0.7:1);
  noiseHit(t,vol,0.004,0,dur,d,{f:base*(acc?1:1.25),f2:base*0.6,q:0.9}); tone(t,'sine',acc?75:90,vol*0.8,0.003,0,0.07,d,{f2:40});
}
const chuffRate = k => Math.abs(k.speed)<0.8 ? 0 : clamp(Math.abs(k.speed)/(2*Math.PI*(k.c.drvR||0.42)*k.c.scale),1.2,12);
function clack(t,vol){ noiseHit(t,vol,0.001,0,0.025,sfxGain,{type:'highpass',f:1800}); tone(t,'triangle',1900,vol*0.3,0.001,0,0.04,sfxGain); thump(t,vol*0.5,sfxGain,140,0.05); }
/* the player's engine: chuffs or engine hum, rails, drift squeal, wall scrape, item roulette; plus the nearest rivals */
const engineAudio = {
  n:null, k:null,
  start(k){
    this.stop(); if(!AC||!k) return; const t=tnow();
    const loop=(type,f,q)=>{ const s=AC.createBufferSource(), fl=AC.createBiquadFilter(), g=AC.createGain(); s.buffer=noiseBuf; s.loop=true; fl.type=type; fl.frequency.value=f; fl.Q.value=q; g.gain.value=0; s.connect(fl); fl.connect(g); g.connect(sfxGain); s.start(t,Math.random()); return {s,fl,g}; };
    const n={ roar:loop('lowpass',300,0.7), squeal:loop('bandpass',3200,14), scrape:loop('bandpass',900,2.5) };
    const sq=AC.createOscillator(), sqg=AC.createGain(); sq.frequency.value=2600; sqg.gain.value=0; sq.connect(sqg); sqg.connect(sfxGain); sq.start(t); n.sq={o:sq,g:sqg};
    if(!isSteamy(k.c)){ const elec=!!k.c.nose, o=AC.createOscillator(), o2=AC.createOscillator(), f=AC.createBiquadFilter(), g=AC.createGain();
      o.type=elec?'sine':'sawtooth'; o2.type=elec?'triangle':'square'; f.type='lowpass'; f.frequency.value=elec?2400:380; g.gain.value=0;
      o.connect(f); o2.connect(f); f.connect(g); g.connect(sfxGain); o.start(t); o2.start(t); n.hum={o,o2,g,elec}; }
    this.n=n; this.k=k; this.chT=0; this.chN=0; this.clackD=0; this.rollT=0; this.rollN=0; this.aiT=0; this.near=[];
  },
  update(dt){
    const n=this.n, k=this.k; if(!n||!AC) return;
    const t=tnow(), on=state==='race'&&!paused&&!k.finished, sp=clamp(Math.abs(k.speed)/k.c.speed,0,1.5), steam=isSteamy(k.c), set=(p,v,tc=0.06)=>p.setTargetAtTime(v,t,tc);
    set(n.roar.g.gain, on&&steam ? 0.008+sp*sp*0.04 : 0); set(n.roar.fl.frequency, 220+sp*520);
    const dr=on&&k.drift>0&&Math.abs(k.speed)>6; set(n.squeal.g.gain, dr?0.035+k.tier*0.012:0, 0.04); set(n.squeal.fl.frequency, 2900+k.tier*380+Math.sin(t*23)*120, 0.02);
    set(n.sq.g.gain, dr?0.008+k.tier*0.004:0, 0.04); set(n.sq.o.frequency, 2500+k.tier*330+Math.sin(t*17)*90, 0.02);
    if(k.wall>0) k.wall-=dt; set(n.scrape.g.gain, on&&k.wall>0 ? 0.11*Math.min(1,Math.abs(k.speed)/18) : 0, 0.03);
    if(n.hum){ const h=n.hum; if(h.elec){ set(h.o.frequency,160+sp*560); set(h.o2.frequency,321+sp*1120); set(h.g.gain,on?0.010+sp*0.022:0); }
      else { set(h.o.frequency,36+sp*64,0.08); set(h.o2.frequency,72.6+sp*128,0.08); set(h.g.gain,on?0.035+sp*0.03:0,0.08); } }
    if(!on||dt<=0) return;
    if(steam&&countdown<=0){ this.chT-=dt*chuffRate(k); if(this.chT<=0){ this.chT=Math.max(this.chT+1,0.2); this.chN++; chuff(t,this.chN%4===1,k,sp); } }
    this.clackD+=Math.abs(k.speed)*dt; if(this.clackD>12&&Math.abs(k.speed)>3){ this.clackD=0; const v=0.04+0.07*Math.min(1,sp); clack(t,v); clack(t+2.6/Math.abs(k.speed),v*0.8); }
    if(k.pending>0){ this.rollT-=dt; if(this.rollT<=0){ this.rollT=0.08; sfx.roll(this.rollN++); } }
    this.aiT-=dt; if(this.aiT<=0){ this.aiT=0.25; this.near=karts.filter(o=>o!==k&&isSteamy(o.c)).map(o=>[o,(o.x-k.x)**2+(o.z-k.z)**2]).filter(a=>a[1]<35*35).sort((a,b)=>a[1]-b[1]).slice(0,2).map(a=>a[0]); }
    for(const o of this.near){ o.chT=(o.chT===undefined?Math.random():o.chT)-dt*chuffRate(o); if(o.chT<=0){ o.chT=Math.max(o.chT+1,0.2); o.chN=(o.chN||0)+1; const d=spot(o.x,o.z,40); if(d) chuff(t,o.chN%4===1,o,clamp(Math.abs(o.speed)/o.c.speed,0,1.5),d,0.7); } }
  },
  stop(){ const n=this.n; if(!n) return; for(const x of [n.roar.s,n.squeal.s,n.scrape.s,n.sq.o].concat(n.hum?[n.hum.o,n.hum.o2]:[])){ try{ x.stop(); }catch(e){} } this.n=null; this.k=null; },
};
/* ambience: a sound bed and occasional events for each track */
const AMB = [ {wind:0.035, birds:1, gust:1}, {wind:0.025, waves:1, gulls:1, gust:1}, {wind:0.05, clank:1, gust:1},
  {wind:0.03, leaves:1, birds:0.5, gust:1}, {howl:1, wind:0.03, gust:1}, {wind:0.015, crickets:1, owl:1},
  {wind:0.025, waves:1, gulls:1, foghorn:1, gust:1}, {wind:0.02, birds:1.4, cuckoo:1, gust:1}, {wind:0.05, hawk:1, gust:1},   // Harbour Lights, Blossom Valley, Red Rock Canyon
  {wind:0.055, curlew:1, gust:1}, {wind:0.02, birds:0.8, frogs:1, gust:1}, {wind:0.03, leaves:1, birds:0.6, woodpecker:1, gust:1},   // Misty Moor, Lakeside Loop, Timber Line
  {wind:0.03, rain:1, thunder:1, gust:1}, {wind:0.03, birds:0.7, crickets:1, gust:1}, {wind:0.03, clank:1, hiss:1, gust:1}, {howl:1, wind:0.025, owl:1, gust:1},   // Rainy Glen, Harvest Fields, Ironworks, Starlight Summit
  {howl:1, wind:0.05, owl:1, clank:1, gust:1} ];   // Lantern Hollow, the hidden mode
const amb = {
  ti:-1, beds:{}, src:[], timers:{},
  start(ti){
    this.stop(); if(!AC) return; this.ti=ti; const A=trackDef(ti).amb||AMB[ti]||{}, t=tnow();
    const bed=(type,f,q,vol)=>{ const s=AC.createBufferSource(), fl=AC.createBiquadFilter(), g=AC.createGain(); s.buffer=noiseBuf; s.loop=true; fl.type=type; fl.frequency.value=f; fl.Q.value=q; g.gain.value=vol; s.connect(fl); fl.connect(g); g.connect(BUS.amb); s.start(t,Math.random()*1.5); this.src.push(s); return {fl,g,base:vol}; };
    if(A.wind) this.beds.wind=bed('lowpass',380,0.6,A.wind);
    if(A.waves) this.beds.waves=bed('lowpass',520,0.5,0.02);
    if(A.leaves) this.beds.leaves=bed('highpass',2600,0.5,0.008);
    if(A.howl) this.beds.howl=bed('bandpass',450,7,0.06);
    if(A.rain){ this.beds.rain=bed('highpass',1800,0.5,0.016); bed('lowpass',500,0.6,0.012); }
    for(const key of ['birds','gulls','clank','crickets','owl','waves','gust','foghorn','cuckoo','hawk','curlew','frogs','woodpecker','thunder','hiss']) if(A[key]) this.timers[key]=t+rand(0.3,2);
  },
  stop(){ for(const s of this.src){ try{ s.stop(); }catch(e){} } this.src=[]; this.beds={}; this.timers={}; this.ti=-1; },
  tick(){
    if(this.ti<0||!AC) return; const now=tnow(), A=trackDef(this.ti).amb||AMB[this.ti]||{}, B=this.beds, out=BUS.amb;
    for(const key in this.timers){ if(this.timers[key]>now+0.25) continue; const t=Math.max(now+0.02,this.timers[key]);
      if(key==='birds'){ const d=panned(rand(-0.9,0.9),out), f=rand(2600,4200), n=2+Math.floor(Math.random()*5); for(let i=0;i<n;i++) tone(t+i*rand(0.07,0.11),'sine',f*rand(0.9,1.15),0.025*A.birds,0.005,0.01,0.05,d,{from:f*rand(0.7,1.3),glide:0.04}); this.timers[key]=t+rand(1.2,4)/A.birds; }
      else if(key==='gulls'){ const d=panned(rand(-0.9,0.9),out); for(let i=0;i<2+Math.floor(Math.random()*2);i++) tone(t+i*0.42,'sawtooth',1350,0.012,0.04,0.1,0.25,filt('lowpass',2000,d),{f2:880,glide2:0.35,vib:9,vibDepth:0.02}); this.timers[key]=t+rand(5,11); }
      else if(key==='clank'){ const d=panned(rand(-0.8,0.8),out); clang(t,rand(180,380),0.025,d,0.9); wet(d,0.6,BUS.ambWet); this.timers[key]=t+rand(3,8); }
      else if(key==='crickets'){ const d=panned(rand(-0.9,0.9),out), f=rand(4300,4900); for(let i=0;i<3;i++) tone(t+i*0.055,'sine',f,0.012,0.004,0.015,0.02,d); this.timers[key]=t+rand(0.3,1); }
      else if(key==='owl'){ const d=panned(rand(-0.7,0.7),out); wet(d,0.7,BUS.ambWet); tone(t,'sine',395,0.04,0.05,0.12,0.2,d,{f2:365,glide2:0.35}); tone(t+0.55,'sine',395,0.035,0.05,0.25,0.3,d,{f2:360,glide2:0.55}); this.timers[key]=t+rand(9,18); }
      else if(key==='waves'&&B.waves){ B.waves.g.gain.setTargetAtTime(0.1,t,0.8); B.waves.g.gain.setTargetAtTime(0.02,t+2.3,1.2); B.waves.fl.frequency.setTargetAtTime(900,t,0.8); B.waves.fl.frequency.setTargetAtTime(450,t+2.3,1.2); this.timers[key]=t+rand(5,8); }
      else if(key==='foghorn'){ const d=panned(rand(-0.6,0.6),out), fl=filt('lowpass',520,d); wet(d,0.9,BUS.ambWet); tone(t,'sawtooth',98,0.026,0.35,1.5,1,fl); tone(t,'sawtooth',147,0.013,0.35,1.5,1,fl); this.timers[key]=t+rand(14,24); }
      else if(key==='cuckoo'){ const d=panned(rand(-0.8,0.8),out); wet(d,0.5,BUS.ambWet); for(let i=0;i<2;i++){ tone(t+i*0.8,'sine',740,0.03,0.01,0.12,0.12,d); tone(t+i*0.8+0.26,'sine',587,0.03,0.01,0.16,0.15,d); } this.timers[key]=t+rand(6,13); }
      else if(key==='hawk'){ const d=panned(rand(-0.8,0.8),out); wet(d,0.9,BUS.ambWet); tone(t,'sawtooth',2500,0.014,0.04,0.25,0.6,filt('bandpass',2300,d,2),{f2:1600,glide2:0.9,vib:26,vibDepth:0.012}); this.timers[key]=t+rand(8,16); }
      else if(key==='curlew'){ const d=panned(rand(-0.8,0.8),out); wet(d,0.8,BUS.ambWet); for(let i=0;i<3;i++) tone(t+i*0.45,'sine',1650,0.022,0.04,0.1,0.16,d,{f2:2450,glide2:0.3}); this.timers[key]=t+rand(7,14); }
      else if(key==='frogs'){ const d=panned(rand(-0.8,0.8),out), f=rand(120,180), fl=filt('lowpass',900,d); for(let i=0;i<2+Math.floor(Math.random()*3);i++) tone(t+i*0.24,'square',f,0.02,0.005,0.05,0.07,fl,{f2:f*0.8,glide2:0.1}); this.timers[key]=t+rand(1,3.5); }
      else if(key==='woodpecker'){ const d=panned(rand(-0.8,0.8),out), n=10+Math.floor(Math.random()*8); wet(d,0.6,BUS.ambWet); for(let i=0;i<n;i++) noiseHit(t+i*0.055,0.06*(1-i/n*0.5),0.001,0,0.02,d,{f:1400,q:3}); this.timers[key]=t+rand(5,11); }
      else if(key==='thunder'){ const d=panned(rand(-0.7,0.7),out); wet(d,1,BUS.ambWet); noiseHit(t,0.14,0.08,0.5,2.6,d,{type:'lowpass',f:240,f2:70}); noiseHit(t+0.05,0.04,0.01,0.05,0.5,d,{type:'lowpass',f:900,f2:200}); this.timers[key]=t+rand(12,25); }
      else if(key==='hiss'){ const d=panned(rand(-0.8,0.8),out); noiseHit(t,0.035,0.05,rand(0.3,0.9),0.5,d,{type:'highpass',f:3500}); this.timers[key]=t+rand(4,9); }
      else if(key==='gust'){ for(const b of [B.wind,B.leaves,B.howl,B.rain]) if(b){ b.g.gain.setTargetAtTime(b.base*rand(0.5,2.2),t,1.2); b.fl.frequency.setTargetAtTime(b.fl.type==='bandpass'?rand(280,850):b.fl.type==='highpass'?rand(2000,3600):rand(250,600),t,1.4); } this.timers[key]=t+rand(2,5); }
    }
  },
};

