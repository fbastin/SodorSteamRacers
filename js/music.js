// Sodor Steam Racers · music: race themes in a style per track, the menu theme, jingles
'use strict';
/* ---------- music ---------- */
/* the race theme (16 bars; each track transposes it with TRACK_KEYS) */
const SONG = [
  { mel:[[0,67,2],[2,64,2],[4,67,2],[6,69,2],[8,72,4],[12,69,2],[14,67,2]], bass:[[0,48,4],[8,43,4]], chd:[[4,[64,67,72]],[12,[64,67,72]]] },
  { mel:[[0,65,3],[3,67,1],[4,69,4],[8,75,2],[10,76,2],[12,74,2],[14,72,2]], bass:[[0,53,4],[8,54,4]], chd:[[4,[65,69,72]],[12,[66,69,72]]] },
  { mel:[[0,76,4],[4,72,2],[6,67,2],[8,69,4],[12,67,2],[14,64,2]], bass:[[0,55,4],[8,57,3],[12,49,3]], chd:[[4,[64,67,72]],[12,[64,69,73]]] },
  { mel:[[0,62,2],[2,64,2],[4,66,2],[6,69,2],[8,67,5],[14,79,1],[15,83,1]], bass:[[0,50,3],[4,54,3],[8,55,3],[12,43,3]], chd:[[4,[66,69,72]],[12,[65,67,71]]] },
  { mel:[[0,67,2],[2,64,2],[4,67,2],[6,69,2],[8,72,4],[12,74,2],[14,76,2]], bass:[[0,48,4],[8,43,4]], chd:[[4,[64,67,72]],[12,[64,67,72]]] },
  { mel:[[0,77,4],[4,76,2],[6,74,2],[8,72,4],[12,69,4]], bass:[[0,53,4],[8,50,4]], chd:[[4,[65,69,72]],[12,[65,69,74]]] },
  { mel:[[0,67,2],[2,72,2],[4,76,4],[8,74,2],[10,72,2],[12,71,2],[14,74,2]], bass:[[0,55,3],[4,52,3],[8,55,3],[12,47,3]], chd:[[4,[64,67,72]],[12,[65,67,71]]] },
  { mel:[[0,72,7],[8,67,2],[10,69,2],[12,70,2],[14,71,2]], bass:[[0,48,3],[4,43,3],[8,48,3],[12,52,3]], chd:[[4,[64,67,72]],[12,[64,67,70]]] },
  { mel:[[0,72,4],[4,77,4],[8,72,2],[10,69,2],[12,65,4]], bass:[[0,53,4],[8,48,4]], chd:[[4,[65,69,72]],[12,[65,69,72]]] },
  { mel:[[0,67,4],[4,76,4],[8,72,2],[10,67,2],[12,64,4]], bass:[[0,48,4],[8,43,4]], chd:[[4,[64,67,72]],[12,[64,67,72]]] },
  { mel:[[0,62,2],[2,66,2],[4,69,2],[6,72,2],[8,74,4],[12,72,2],[14,69,2]], bass:[[0,50,4],[8,45,4]], chd:[[4,[66,69,72]],[12,[66,69,72]]] },
  { mel:[[0,71,6],[6,67,2],[8,69,2],[10,71,2],[12,72,2],[14,74,2]], bass:[[0,55,4],[6,55,2],[8,54,3],[12,53,3]], chd:[[4,[67,71,74]],[12,[65,67,71]]] },
  { mel:[[0,76,4],[4,74,2],[6,71,2],[8,72,4],[12,69,4]], bass:[[0,52,3],[4,44,3],[8,45,3],[12,52,3]], chd:[[4,[64,68,71]],[12,[64,69,72]]] },
  { mel:[[0,77,2],[2,76,2],[4,74,2],[6,72,2],[8,75,4],[12,72,2],[14,69,2]], bass:[[0,53,3],[4,48,3],[8,54,3],[12,48,3]], chd:[[4,[65,69,72]],[12,[66,69,72]]] },
  { mel:[[0,67,2],[2,72,2],[4,76,2],[6,79,2],[8,77,2],[10,74,2],[12,71,2],[14,67,2]], bass:[[0,55,3],[4,52,3],[8,55,3],[12,43,3]], chd:[[4,[64,67,72]],[12,[65,67,71]]] },
  { mel:[[0,72,7],[8,72,3],[12,76,2],[14,79,2]], bass:[[0,48,3],[4,43,3],[8,48,4],[12,43,3]], chd:[[4,[64,67,72]],[8,[64,67,72]],[12,[67,72,76]]] }
];
const TRACK_KEYS = [0, 2, -2, -3, 5, -4, 3, 4, -5, -1, 1, 2, -3, 0, -2, 3];
/* the menu theme: eight gentle bars in C major (same format as SONG: [step, note, length]) */
const MENU_SONG = [
  { mel:[[0,76,4],[4,79,2],[6,76,2],[8,74,4],[12,72,4]], bass:[[0,48,8],[8,43,8]], chd:[[4,[64,67,72]],[12,[64,67,72]]] },
  { mel:[[0,77,4],[4,76,2],[6,74,2],[8,72,6],[14,69,2]], bass:[[0,41,8],[8,48,8]], chd:[[4,[65,69,72]],[12,[65,69,72]]] },
  { mel:[[0,74,4],[4,71,2],[6,67,2],[8,69,4],[12,71,4]], bass:[[0,43,8],[8,50,8]], chd:[[4,[67,71,74]],[12,[67,71,74]]] },
  { mel:[[0,72,8],[8,67,4],[12,64,4]], bass:[[0,48,8],[8,43,8]], chd:[[4,[64,67,72]],[12,[64,67,72]]] },
  { mel:[[0,76,4],[4,77,2],[6,76,2],[8,72,4],[12,69,4]], bass:[[0,45,8],[8,52,8]], chd:[[4,[64,69,72]],[12,[64,69,72]]] },
  { mel:[[0,74,4],[4,72,2],[6,74,2],[8,77,6],[14,76,2]], bass:[[0,50,8],[8,45,8]], chd:[[4,[65,69,74]],[12,[65,69,74]]] },
  { mel:[[0,74,4],[4,79,4],[8,77,2],[10,76,2],[12,74,4]], bass:[[0,43,8],[8,47,8]], chd:[[4,[65,71,74]],[12,[65,71,74]]] },
  { mel:[[0,72,12]], bass:[[0,48,8],[8,36,8]], chd:[[4,[64,67,72]],[12,[64,67,72]]] },
];
/* a musical style per track: tempo (seconds per step), swing, instruments and drum pattern */
const STYLES = [
  {step:0.11,  swing:0,    lead:'clar',      bass:'pluck',  drums:'pop',     arp:'celesta', chord:'stab', gain:0.9},        // Sodor Meadows: bright and bouncy
  {step:0.105, swing:0.12, lead:'marimba',   bass:'pluck',  drums:'calypso', arp:'marimba', chord:'marimba'},     // Seaside Line: calypso
  {step:0.1,   swing:0,    lead:'drive',     bass:'dist',   drums:'rock',    arp:null,      chord:'power', gain:0.74},      // Quarry Run: rock
  {step:0.115, swing:0.08, lead:'accordion', bass:'oompah', drums:'brush',   arp:null,      chord:'accordion', gain:1.4},   // Autumn Woods: folk
  {step:0.112, swing:0,    lead:'flute',     bass:'pluck',  drums:'bells',   arp:'glock',   chord:'stab', pad:true, gain:1.2}, // Snowy Pass: sleigh bells
  {step:0.125, swing:0.22, lead:'trumpet',   bass:'walk',   drums:'swing',   arp:null,      chord:'none', pad:true, gain:1.55}, // Moonlight Yard: night swing
  {step:0.118, swing:0.1,  lead:'brass',     bass:'oompah', drums:'march',   arp:null,      chord:'stab', gain:1.3},        // Harbour Lights: brass band
  {step:0.11,  swing:0,    lead:'harp',      bass:'pluck',  drums:'lilt',    arp:'celesta', chord:'none', pad:true, gain:1.3},  // Blossom Valley: harp and celesta
  {step:0.1,   swing:0,    lead:'trumpet',   bass:'pluck',  drums:'gallop',  arp:null,      chord:'stab', gain:1.25},       // Red Rock Canyon: western gallop
  {step:0.115, swing:0.1,  lead:'pipes',     bass:'oompah', drums:'jig',     arp:'harp',    chord:'none', pad:true, gain:1.35}, // Misty Moor: pipes and drum
  {step:0.12,  swing:0.06, lead:'flute',     bass:'pluck',  drums:'reggae',  arp:null,      chord:'skank', gain:1.2},       // Lakeside Loop: reggae
  {step:0.1,   swing:0,    lead:'banjo',     bass:'oompah', drums:'train',   arp:null,      chord:'stab', gain:1.35},       // Timber Line: bluegrass
  {step:0.128, swing:0.2,  lead:'organ',     bass:'walk',   drums:'brush',   arp:null,      chord:'none', pad:true, gain:1.4},  // Rainy Glen: organ jazz
  {step:0.105, swing:0.05, lead:'fiddle',    bass:'oompah', drums:'polka',   arp:null,      chord:'accordion', gain:1.35},  // Harvest Fields: barn dance
  {step:0.095, swing:0,    lead:'chip',      bass:'dist',   drums:'motor',   arp:null,      chord:'power', gain:0.8},       // Ironworks: machine beat
  {step:0.118, swing:0,    lead:'celesta',   bass:'pluck',  drums:'sparkle', arp:'harp',    chord:'none', pad:true, gain:1.35}, // Starlight Summit: music box
];
const MENU_STYLE = {step:0.15, swing:0, lead:'celesta', bass:'pluck', drums:'soft', arp:null, chord:'none', pad:true, gain:1.5};
const LEADV = {clar:1, marimba:1.3, drive:0.75, accordion:0.85, flute:1.15, trumpet:0.95, celesta:1.25, brass:1, harp:1.2, pipes:0.8, organ:1, banjo:1.1, fiddle:0.9, chip:0.7, haunt:1.05};
const MI = () => BUS.musicIn;
const VOICES = {
  clar(m,dur,t,v){ const f=m2f(m), fl=filt('lowpass',f*3,MI()); dsend(fl,0.22);
    tone(t,'square',f,v*0.5,0.025,Math.max(0,dur-0.06),0.12,fl,{vib:5.2,vibDepth:0.004,vibDelay:0.15}); tone(t,'sine',f,v*0.5,0.02,Math.max(0,dur-0.06),0.12,fl); },
  marimba(m,dur,t,v){ const f=m2f(m), g=AC.createGain(); g.connect(MI()); dsend(g,0.2); tone(t,'sine',f,v,0.002,0,0.5,g); tone(t,'sine',f*4,v*0.2,0.001,0,0.08,g); tone(t,'sine',f*10,v*0.05,0.001,0,0.03,g); },
  drive(m,dur,t,v){ const f=m2f(m), ws=AC.createWaveShaper(); ws.curve=shaperCurve; ws.oversample='2x'; ws.connect(filt('lowpass',2600,MI()));
    tone(t,'sawtooth',f,v*0.6,0.01,Math.max(0,dur-0.03),0.1,ws); tone(t,'sawtooth',f*1.006,v*0.4,0.01,Math.max(0,dur-0.03),0.1,ws); },
  accordion(m,dur,t,v){ const f=m2f(m), tr=AC.createGain(), l=AC.createOscillator(), lg=AC.createGain(), end=t+dur+0.2; tr.gain.value=0.75; l.frequency.value=5.5; lg.gain.value=0.25; l.connect(lg); lg.connect(tr.gain); l.start(t); l.stop(end); tr.connect(MI());
    const fl=filt('lowpass',2300,tr), h=Math.max(0,dur-0.05); tone(t,'sawtooth',f,v*0.4,0.03,h,0.1,fl,{detune:-7}); tone(t,'sawtooth',f,v*0.4,0.03,h,0.1,fl,{detune:7}); tone(t,'square',f/2,v*0.15,0.03,h,0.1,fl); },
  flute(m,dur,t,v){ const f=m2f(m), fl=filt('lowpass',f*4,MI()), h=Math.max(0,dur-0.08); dsend(fl,0.3);
    tone(t,'sine',f,v*0.8,0.06,h,0.12,fl,{vib:5,vibDepth:0.005,vibDelay:0.15}); tone(t,'triangle',f*2,v*0.08,0.06,h,0.1,fl); noiseHit(t,v*0.12,0.06,h,0.1,fl,{f:f*2,q:4}); },
  trumpet(m,dur,t,v){ const f=m2f(m), fl=AC.createBiquadFilter(); fl.type='lowpass'; fl.Q.value=1.5; fl.frequency.setValueAtTime(f*1.2,t); fl.frequency.linearRampToValueAtTime(f*7,t+0.05); fl.frequency.setTargetAtTime(f*3.5,t+0.06,0.1); fl.connect(MI()); dsend(fl,0.2);
    tone(t,'sawtooth',f,v*0.5,0.03,Math.max(0,dur-0.05),0.12,fl,{vib:5,vibDepth:0.004,vibDelay:0.2}); },
  celesta(m,dur,t,v){ const f=m2f(m), g=AC.createGain(); g.connect(MI()); dsend(g,0.3); tone(t,'sine',f,v,0.002,0,1.1,g); tone(t,'sine',f*2,v*0.3,0.002,0,0.5,g); tone(t,'sine',f*4.01,v*0.1,0.001,0,0.2,g); },
  glock(m,dur,t,v){ const f=m2f(m)*2, g=AC.createGain(); g.connect(MI()); tone(t,'sine',f,v,0.001,0,0.9,g); tone(t,'sine',f*2.76,v*0.2,0.001,0,0.15,g); },
  brass(m,dur,t,v){ const f=m2f(m), fl=AC.createBiquadFilter(); fl.type='lowpass'; fl.frequency.setValueAtTime(600,t); fl.frequency.linearRampToValueAtTime(3400,t+0.06); fl.frequency.setTargetAtTime(2000,t+0.07,0.15); fl.connect(MI());
    tone(t,'sawtooth',f,v*0.45,0.04,Math.max(0,dur-0.06),0.2,fl); tone(t,'sawtooth',f*1.004,v*0.45,0.04,Math.max(0,dur-0.06),0.2,fl); },
  stab(m,dur,t,v){ tone(t,'triangle',m2f(m),v,0.01,0,dur,MI()); },
  pad(notes,dur,t,v){ const fl=filt('lowpass',1100,MI()); for(const m of notes){ const f=m2f(m); for(const dt of [-8,8]) tone(t,'sawtooth',f,v/notes.length,0.35,Math.max(0,dur-0.4),0.6,fl,{detune:dt}); } },
  pluck(m,dur,t,v){ const f=m2f(m), fl=AC.createBiquadFilter(); fl.type='lowpass'; fl.frequency.setValueAtTime(f*7,t); fl.frequency.exponentialRampToValueAtTime(f*1.5,t+0.18); fl.connect(MI());
    tone(t,'sawtooth',f,v*0.45,0.005,0,dur,fl); tone(t,'sine',f,v*0.6,0.005,dur*0.3,dur*0.7,MI()); },
  dist(m,dur,t,v){ const f=m2f(m), ws=AC.createWaveShaper(); ws.curve=shaperCurve; ws.connect(filt('lowpass',950,MI())); tone(t,'sawtooth',f,v*0.6,0.005,dur*0.5,dur*0.5,ws); },
  harp(m,dur,t,v){ const f=m2f(m), g=AC.createGain(); g.connect(MI()); dsend(g,0.3); tone(t,'triangle',f,v*0.9,0.003,0,Math.max(0.6,dur*1.5),g); tone(t,'sine',f*2,v*0.25,0.002,0,0.4,g); tone(t,'sine',f*3,v*0.08,0.002,0,0.2,g); },
  pipes(m,dur,t,v){ const f=m2f(m), fl=filt('bandpass',f*2.2,MI(),1.2), h=Math.max(0,dur-0.04); dsend(fl,0.25);
    tone(t,'sawtooth',f,v*0.75,0.015,h,0.06,fl,{vib:6,vibDepth:0.003}); tone(t,'square',f*1.002,v*0.35,0.015,h,0.06,fl); },
  organ(m,dur,t,v){ const f=m2f(m), tr=AC.createGain(), l=AC.createOscillator(), lg=AC.createGain(), end=t+dur+0.2, h=Math.max(0,dur-0.03); tr.gain.value=0.8; l.frequency.value=6.2; lg.gain.value=0.2; l.connect(lg); lg.connect(tr.gain); l.start(t); l.stop(end); tr.connect(MI()); dsend(tr,0.15);
    for(const [r,a] of [[1,0.5],[2,0.3],[3,0.18],[4,0.1]]) tone(t,'sine',f*r,v*a,0.008,h,0.06,tr); },
  banjo(m,dur,t,v){ const f=m2f(m); for(let k=0,s=0;s<Math.max(dur-0.02,0.01);k++,s+=0.21){   // a picked roll that keeps long notes ringing
    const fl=AC.createBiquadFilter(), at=t+s, ff=f*(k%2?2:1); fl.type='lowpass'; fl.frequency.setValueAtTime(ff*9,at); fl.frequency.exponentialRampToValueAtTime(ff*2,at+0.12); fl.connect(MI());
    tone(at,'sawtooth',ff,v*(k?0.32:0.5),0.002,0,0.28,fl); tone(at,'square',ff*2,v*0.1,0.002,0,0.1,fl); } },
  fiddle(m,dur,t,v){ const f=m2f(m), fl=filt('lowpass',f*5,MI()), h=Math.max(0,dur-0.05); dsend(fl,0.2);
    tone(t,'sawtooth',f,v*0.55,0.04,h,0.1,fl,{vib:6.2,vibDepth:0.006,vibDelay:0.1}); tone(t,'sawtooth',f*1.003,v*0.25,0.04,h,0.1,fl,{vib:5.6,vibDepth:0.005,vibDelay:0.12}); },
  chip(m,dur,t,v){ const f=m2f(m), h=Math.max(0,dur*0.7-0.02), fl=filt('lowpass',5000,MI()); tone(t,'square',f,v*0.45,0.004,h,0.05,fl); tone(t,'square',f*2,v*0.08,0.004,h*0.5,0.04,fl); },
  upright(m,dur,t,v){ const f=m2f(m); tone(t,'sine',f,v,0.008,0,dur*1.2,MI()); tone(t,'triangle',f*2,v*0.15,0.004,0,0.12,MI()); noiseHit(t,v*0.1,0.001,0,0.03,MI(),{type:'lowpass',f:1200}); },
  haunt(m,dur,t,v){ const f=m2f(m), fl=filt('lowpass',f*2.9,MI(),1.6), h=Math.max(0,dur-0.12); dsend(fl,0.58);
    tone(t,'sine',f,v*0.62,0.12,h,0.75,fl,{f2:f*0.965,glide2:dur+0.4,vib:4.2,vibDepth:0.022,vibDelay:0.04});
    tone(t,'triangle',f*1.014,v*0.30,0.16,h,0.65,fl,{f2:f*0.97,glide2:dur+0.3,vib:5.9,vibDepth:0.026});
    tone(t,'sine',f*1.414,v*0.14,0.22,h*0.8,0.6,fl,{f2:f*1.36,glide2:dur+0.3}); },
  drone(m,dur,t,v){ const f=m2f(m), fl=AC.createBiquadFilter(), h=Math.max(0,dur-0.6);
    fl.type='lowpass'; fl.Q.value=2.8; fl.frequency.setValueAtTime(170,t); fl.frequency.linearRampToValueAtTime(340,t+dur*0.5); fl.frequency.linearRampToValueAtTime(135,t+dur); fl.connect(MI());
    tone(t,'sawtooth',f,v*0.55,0.5,h,1.2,fl,{detune:-14});
    tone(t,'sawtooth',f*1.008,v*0.48,0.5,h,1.2,fl,{detune:18});
    tone(t,'sawtooth',f*1.414,v*0.24,0.7,h*0.8,1.2,fl,{detune:-9});   // grinding tritone floor
    tone(t,'sine',f*0.5,v*0.62,0.4,h,1.2,fl); },
  creep(m,dur,t,v){ const f=m2f(m), g=AC.createGain(); g.connect(MI()); dsend(g,0.55);   // broken, out-of-tune music box
    tone(t,'sine',f,v*0.75,0.004,0,1.6,g,{f2:f*0.975,glide2:1.4,vib:3.8,vibDepth:0.016});
    tone(t,'sine',f*2.04,v*0.32,0.003,0,0.9,g,{f2:f*1.96,glide2:0.8});
    tone(t,'triangle',f*3.93,v*0.14,0.002,0,0.45,g); },
  screech(m,dur,t,v){ const f=m2f(m), fl=AC.createBiquadFilter();   // bowed-metal dissonant horror swell
    fl.type='bandpass'; fl.Q.value=3.2; fl.frequency.setValueAtTime(f*0.9,t); fl.frequency.exponentialRampToValueAtTime(f*2.4,t+dur*0.6); fl.frequency.exponentialRampToValueAtTime(f*0.8,t+dur+0.9); fl.connect(MI()); dsend(fl,0.5);
    for(const r of [1,1.06,1.414]) tone(t,'sawtooth',f*r,v*0.26,dur*0.45,0.18,0.95,fl,{f2:f*r*0.94,glide2:dur+0.8,vib:7.2,vibDepth:0.02});
    noiseHit(t,v*0.28,dur*0.4,0.15,0.9,fl,{f:f*1.8,f2:f*0.9,q:2.5}); },
};
const DRUM = {
  kick(t,v){ tone(t,'sine',150,v,0.002,0,0.28,MI(),{f2:42,glide2:0.12}); noiseHit(t,v*0.15,0.001,0,0.015,MI(),{type:'highpass',f:2500}); },
  snare(t,v){ noiseHit(t,v*0.5,0.001,0,0.16,MI(),{f:1900,q:0.8}); tone(t,'triangle',190,v*0.35,0.001,0,0.09,MI(),{f2:150}); },
  hat(t,v){ noiseHit(t,v*0.3,0.001,0,0.035,MI(),{type:'highpass',f:7500}); },
  open(t,v){ noiseHit(t,v*0.25,0.002,0,0.28,MI(),{type:'highpass',f:7000}); },
  chug(t,v){ noiseHit(t,v*0.35,0.002,0,0.05,MI(),{f:1500,q:1.8}); },
  rim(t,v){ tone(t,'triangle',1750,v*0.25,0.001,0,0.03,MI()); noiseHit(t,v*0.2,0.001,0,0.025,MI(),{f:3000}); },
  shaker(t,v){ noiseHit(t,v*0.22,0.012,0,0.05,MI(),{f:6000,q:1.2}); },
  bongo(t,v){ tone(t,'sine',330,v*0.5,0.002,0,0.16,MI(),{f2:290}); },
  brush(t,v){ noiseHit(t,v*0.3,0.03,0,0.18,MI(),{f:3200,q:0.6}); },
  jingle(t,v){ for(let i=0;i<3;i++) tone(t+Math.random()*0.015,'sine',rand(5200,8200),v*0.07,0.001,0,0.12,MI()); noiseHit(t,v*0.18,0.002,0,0.09,MI(),{type:'highpass',f:6500}); },
  ride(t,v){ tone(t,'sine',3150,v*0.06,0.001,0,0.6,MI()); tone(t,'sine',4730,v*0.04,0.001,0,0.4,MI()); noiseHit(t,v*0.14,0.001,0,0.3,MI(),{type:'highpass',f:5000}); },
  crash(t,v){ noiseHit(t,v*0.45,0.002,0,1.4,MI(),{type:'highpass',f:3500}); },
  tom(t,v){ tone(t,'sine',125,v*0.6,0.002,0,0.22,MI(),{f2:85,glide2:0.15}); noiseHit(t,v*0.12,0.001,0,0.03,MI(),{f:900}); },
  anvil(t,v){ clang(t,1150,v*0.08,MI(),0.35); },
  boom(t,v){ tone(t,'sine',82,v*1.1,0.008,0,0.9,MI(),{f2:28,glide2:0.75}); noiseHit(t,v*0.35,0.01,0.08,0.9,MI(),{type:'lowpass',f:190,f2:55}); },
  scrape(t,v){ noiseHit(t,v*0.22,0.04,0.06,0.42,MI(),{type:'bandpass',f:1800,f2:620,q:4.5}); clang(t,rand(260,460),v*0.05,MI(),0.75); },
};
const DRUMS = {
  pop:    [['kick',[0,8,10],1],['snare',[4,12],0.8],['hat',[0,2,4,6,8,10,12,14],0.35],['chug',[2,6,10,14],0.5]],
  calypso:[['kick',[0,3,8,11],0.9],['rim',[2,6,10,14],0.55],['shaker',[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15],0.3],['bongo',[7,15],0.5]],
  rock:   [['kick',[0,6,8,10],1.1],['snare',[4,12],1],['hat',[0,2,4,6,8,10,12],0.4],['open',[14],0.4]],
  brush:  [['kick',[0,8],0.7],['brush',[4,12],0.7],['shaker',[2,6,10,14],0.3]],
  bells:  [['kick',[0,8],0.6],['jingle',[0,2,4,6,8,10,12,14],0.45],['snare',[12],0.4]],
  swing:  [['kick',[0,8],0.55],['ride',[0,4,6,8,12,14],0.45],['rim',[4,12],0.45]],
  soft:   [['brush',[4,12],0.35],['shaker',[2,6,10,14],0.18]],
  march:  [['kick',[0,8],0.9],['snare',[4,12,14],0.7],['snare',[15],0.35],['hat',[0,4,8,12],0.25]],
  lilt:   [['kick',[0,8,11],0.7],['rim',[4,12],0.5],['shaker',[0,2,4,6,8,10,12,14],0.3],['hat',[3,7,11,15],0.18]],
  gallop: [['kick',[0,8],0.9],['tom',[6,14],0.6],['snare',[4,12],0.6],['brush',[0,2,3,4,6,7,8,10,11,12,14,15],0.32]],
  jig:    [['tom',[0,3,6,8,11,14],0.7],['brush',[4,12],0.5],['shaker',[1,2,4,5,7,9,10,12,13,15],0.2]],
  reggae: [['kick',[8],1],['rim',[8],0.7],['hat',[0,2,4,6,8,10,12,14],0.3],['shaker',[3,7,11,15],0.2]],
  train:  [['kick',[0,8],0.8],['snare',[4,12],0.55],['brush',[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15],0.3]],
  polka:  [['kick',[0,8],0.9],['snare',[4,12],0.5],['chug',[2,6,10,14],0.55],['hat',[2,6,10,14],0.25]],
  motor:  [['kick',[0,4,8,12],1],['snare',[4,12],0.7],['open',[2,6,10,14],0.3],['hat',[1,3,5,7,9,11,13,15],0.2],['anvil',[7,15],0.45]],
  sparkle:[['kick',[0,8],0.5],['jingle',[4,12],0.35],['shaker',[2,6,10,14],0.25],['ride',[0,8],0.25]],
  dread:  [['kick',[0,3],0.9],['boom',[0],0.55],['anvil',[7,13],0.5],['scrape',[11],0.7]],
};
const DV = 0.55;
const rootAt = (bar,st) => { let r=bar.bass[0][1]; for(const [s,m] of bar.bass) if(s<=st) r=m; return r; };
const chordAt = (bar,st) => { const c=bar.chd.filter(([s])=>s<=st+4); return (c.length?c[c.length-1]:bar.chd[0])[1]; };
const near = (n,ref) => { while(n>ref+6) n-=12; while(n<ref-6) n+=12; return n; };
function playStep(S,bar,next,st,t,sd,tr,v,fin){
  for(const [s,m,l] of bar.mel) if(s===st) VOICES[S.lead](m+tr,l*sd*0.92,t,0.065*v*(LEADV[S.lead]||1));
  const root=rootAt(bar,st);
  if(S.bass==='pluck'){ for(const [s,m,l] of bar.bass) if(s===st) VOICES.pluck(m+tr,l*sd*0.85,t,0.095*v); }
  else if(S.bass==='dist'){ if(st%2===0) VOICES.dist(root+tr,sd*1.7,t,0.07*v); }
  else if(S.bass==='oompah'){ if(st===0||st===8){ const n=st===0?root:(root+7>58?root-5:root+7); VOICES.pluck(n+tr,sd*3.5,t,0.1*v); } }
  else if(S.bass==='walk'&&st%4===0){ const ch=chordAt(bar,st), q=st/4, minor=ch.some(n=>(n-root+120)%12===3), nr=rootAt(next,0);
    const n=[root, root+(minor?3:4), root+7, near(nr+(nr>root?-1:1),root+5)][q]; VOICES.upright(n+tr,sd*3.6,t,0.12*v); }
  for(const [s,ns] of bar.chd) if(s===st){
    if(S.chord==='stab') for(const n of ns) VOICES.stab(n+tr,sd*1.4,t,0.024*v);
    else if(S.chord==='marimba') for(const n of ns) VOICES.marimba(n+tr,sd,t,0.022*v);
    else if(S.chord==='accordion') for(const n of ns) VOICES.accordion(n+tr,sd*1.6,t,0.018*v);
    else if(S.chord==='power') for(const n of [root+12,root+19]) VOICES.drive(n+tr,sd*1.2,t,0.03*v);
  }
  if(S.chord==='skank'&&st%4===2) for(const n of chordAt(bar,st)) VOICES.organ(n+tr,sd*0.8,t,0.014*v);   // off-beat chords
  if(S.pad&&(st===0||st===8)) VOICES.pad(chordAt(bar,st).map(n=>n+tr),sd*8,t,(S.horror?0.026:0.03)*v);
  if(S.drone&&st===0) VOICES.drone(root-12+tr,sd*16,t,(S.horror?0.105:0.085)*v);
  if(S.horror){
    if(bar.creep) for(const [s,m] of bar.creep) if(s===st) VOICES.creep(m+tr,sd*6,t,0.055*v);
    if(bar.screech) for(const [s,m] of bar.screech) if(s===st) VOICES.screech(m+tr,sd*5,t,0.075*v);
    if(fin&&(st===8||st===11)) DRUM.kick(t,0.9*v*DV);
    if(fin&&st===15) DRUM.scrape(t,0.65*v*DV);
  }
  if(S.arp&&st%2===0){ const ch=chordAt(bar,st); VOICES[S.arp](ch[(st/2)%ch.length]+12+tr,sd*1.8,t,(S.arp==='marimba'?0.018:0.022)*v); }
  const P=DRUMS[S.drums]; if(P) for(const [inst,steps,vel] of P) if(steps.includes(st)) DRUM[inst](t,vel*v*DV);
  if(fin&&P&&!S.horror&&st%2===1) DRUM.hat(t,0.25*v*DV);
  if(musicFill&&st===0){ DRUM.crash(t,0.6*v*DV); DRUM.kick(t,v*DV); musicFill=false; }
}
let musicFill=false, musicHold=0, musicMode='', jukeTrack=null, jukeFin=false;
const STYLE_LABELS=['Bright pop','Calypso','Rock','Folk','Sleigh bells','Night swing','Brass band','Harp','Western','Pipes','Reggae','Bluegrass','Organ jazz','Barn dance','Machine beat','Music box'];
function setJukebox(ti, fin=false){ jukeTrack=ti; jukeFin=!!fin; musicStep=0; musicHold=0; if(AC) musicNextT=tnow()+0.03; if(ti!==null&&ti!==-2&&!musicOn) setMusic('on'); }
function silenceJukebox(){ jukeTrack=-2; jukeFin=false; musicStep=0; }
function stopJukebox(){ if(jukeTrack!==null){ jukeTrack=null; jukeFin=false; musicStep=0; } }
function tickMusic(){
  if(!AC) return;
  if(!paused) amb.tick();
  const running = audioClock!==null || AC.state==='running';
  const jk = jukeTrack!==null && state==='menu';
  menuRecSync(running && musicOn && (jk ? jukeTrack===-1 : state==='menu'));
  if(!running || !musicOn || paused || (jk && jukeTrack===-2) || (!jk && state==='race' && countdown>0)){ musicNextT=tnow()+0.04; return; }
  const now=tnow(), mode = jk ? (jukeTrack===-1?'menu':'race') : (state==='menu' ? 'menu' : (player&&player.finished ? 'results' : 'race'));
  if(mode!==musicMode){ musicMode=mode; musicStep=0; if(mode!=='results') musicHold=0; }
  if(now<musicHold){ musicNextT=musicHold; return; }   // a jingle is playing
  if(mode==='menu' && menuRec.state!=='none'){ musicNextT=now+0.04; return; }   // the recorded theme plays (or is still loading)
  if(!jk && mode!=='menu' && hollowOn()){ musicNextT=now+0.04; return; }   // Lantern Hollow has no music, only the wind
  const race=mode==='race', jt=jk?jukeTrack:curTrack, fin=jk?(jukeTrack>=0&&jukeFin):(race&&player.lap>=raceLaps);
  const def=trackDef(jt), S=race?(def.style||STYLES[jt]||STYLES[0]):MENU_STYLE, song=race?(def.song||SONG):MENU_SONG;
  const sd=S.step*(fin?(S.horror?0.78:0.86):1), tr=(race?(def.key!=null?def.key:(TRACK_KEYS[jt]||0)):0)+(fin?(S.horror?-1:2):0), v=(mode==='results'?0.55:mode==='menu'?0.75:1)*(S.gain||1);
  if(musicNextT < now-0.05) musicNextT = now+0.02;
  while(musicNextT < now+0.12){
    const bi=Math.floor(musicStep/16)%song.length, st=musicStep%16;
    playStep(S,song[bi],song[(bi+1)%song.length],st,musicNextT+(st%4===2?S.swing*sd*2:0),sd,tr,v,fin);
    musicNextT+=sd; musicStep=(musicStep+1)%(song.length*16);
  }
}
/* the menu theme: a recorded piece (music/menu.js, made with Composer and ACE-Step 1.5), looped at the music volume.
   It is loaded as a script because a page opened as a file may not fetch files nor play them through Web Audio;
   without it, the synthesised menu theme plays. */
const menuRec = {state:'loading', buf:null, src:null, g:null, a:0, b:0};   // state: loading, ready or none
(()=>{ const s=document.createElement('script'); s.src='music/menu.js'; s.onload=()=>decodeMenuRec(true); s.onerror=()=>{ menuRec.state='none'; }; document.head.appendChild(s); })();
function decodeMenuRec(loaded){   // called when the script has loaded and when audio starts, whichever comes last decodes
  const m=window.SSR_MENU_MUSIC; if(!m||!m.data){ if(loaded) menuRec.state='none'; return; }
  if(!AC||menuRec.buf||menuRec.decoding) return; menuRec.decoding=true;
  try{ const bin=atob(m.data), u=new Uint8Array(bin.length); for(let i=0;i<bin.length;i++) u[i]=bin.charCodeAt(i);
    AC.decodeAudioData(u.buffer, b=>{   // MP3 decoders differ on the encoder delay: find where the sound starts, then place the loop from there
      const d=b.getChannelData(0); let i0=0; while(i0<d.length&&i0<b.sampleRate*0.3&&Math.abs(d[i0])<0.004) i0++;
      const t0=i0<b.sampleRate*0.3?i0/b.sampleRate:0; menuRec.a=t0+m.loopStart; menuRec.b=t0+m.loopEnd; menuRec.gain=m.gain||1; menuRec.buf=b; menuRec.state='ready'; },
      ()=>{ menuRec.state='none'; });
  }catch(e){ menuRec.state='none'; }
}
function menuRecSync(want){   // start the recorded theme on the menu, fade it out when leaving
  const r=menuRec, t=tnow();
  if(want&&r.buf&&!r.src){ r.g=AC.createGain(); r.g.gain.setValueAtTime(0,t); r.g.gain.linearRampToValueAtTime(r.gain,t+1.2); r.g.connect(BUS.recVol);
    r.src=AC.createBufferSource(); r.src.buffer=r.buf; r.src.loop=true; r.src.loopStart=r.a; r.src.loopEnd=r.b; r.src.connect(r.g); r.src.start(t,r.a); }
  else if(!want&&r.src){ r.g.gain.cancelScheduledValues(t); r.g.gain.setValueAtTime(r.g.gain.value,t); r.g.gain.linearRampToValueAtTime(0,t+0.6); r.src.stop(t+0.65); r.src=null; r.g=null; }
}
/* short fanfares for the finish line */
const JINGLES = {
  win:     {notes:[[0,67,1],[1,72,1],[2,76,1],[3,79,3],[6,76,1],[7,79,6]], chord:[7,[72,76,79,84],6], roll:6, step:0.12},
  podium:  {notes:[[0,72,1],[1,76,1],[2,79,4],[6,77,1],[7,79,4]], chord:[7,[67,72,76],4], step:0.12},
  other:   {notes:[[0,72,2],[2,71,2],[4,69,2],[6,67,6]], chord:[6,[60,64,67],6], step:0.16, soft:true},
  champion:{notes:[[0,67,1],[1,72,1],[2,76,1],[3,79,2],[5,76,1],[6,79,2],[8,84,2],[10,83,1],[11,84,8]], chord:[11,[72,76,79,84],8], roll:10, step:0.12},
};
function playJingle(type){
  if(!AC||!musicOn||!JINGLES[type]) return; const j=JINGLES[type], t0=tnow()+0.05, sd=j.step, [cs,ns,cl]=j.chord;
  for(const [s,m,l] of j.notes) VOICES[j.soft?'clar':'brass'](m,l*sd*0.95,t0+s*sd,j.soft?0.075:0.13);
  if(j.soft) VOICES.pad(ns,cl*sd,t0+cs*sd,0.05); else for(const n of ns) VOICES.brass(n,cl*sd,t0+cs*sd,0.05);
  if(j.roll){ for(let s=0;s<j.roll*2;s++) DRUM.snare(t0+s*sd/2,(0.12+0.3*s/(j.roll*2))*DV); DRUM.crash(t0+cs*sd,0.8*DV); DRUM.kick(t0+cs*sd,DV*1.2); }
  musicHold=t0+(cs+cl)*sd+0.5; musicMode='results'; musicStep=0;
}
function initAudio(){
  if(AC){ if(AC.state === 'suspended' && audioClock===null) AC.resume(); syncMusicGain(); return; }
  try{
    AC = new (window.AudioContext || window.webkitAudioContext)();
    AC.onstatechange = () => syncSoundHint();
    setupMixer(); decodeMenuRec();
    musicNextT = tnow() + 0.05;
    if(!musicTimer) musicTimer = setInterval(tickMusic, 40);
    if(T) amb.start(state==='race'?curTrack:menuTrack());
  }catch(e){ AC = null; }
  syncMusicGain();
}
function beep(f,dur,type='square',vol=0.12,f2){ if(!AC) return; tone(tnow(),type,f,vol,0.002,0,dur,sfxGain,f2?{f2}:{}); }
function noise(dur,freq,vol){ if(!AC) return; noiseHit(tnow(),vol,0.002,0,dur,sfxGain,{f:freq}); }
const whistle = () => playerWhistle();
let whistleCD = 0;
function whistlePuff(k){
  if(!k||k.c.type!=='steam') return;
  const fx=Math.sin(k.h), fz=Math.cos(k.h), sc=k.c.scale;
  for(let i=0;i<2;i++) puff(k.x+fx*0.2*sc+rand(-0.15,0.15), (2.25+i*0.22)*sc, k.z+fz*0.2*sc+rand(-0.15,0.15), 0xffffff, 3.2+i*0.5, 0.72+i*0.18);
}
function playerWhistle(){
  const now=performance.now(); if(now<whistleCD) return;
  if(state==='race'){ if(paused||!player) return; whistleCD=now+450; engineWhistle(player.c); whistlePuff(player); }
  else if(state==='menu'){ whistleCD=now+450; engineWhistle(CHARS[selChar]); }
}

