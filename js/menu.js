// Sodor Steam Racers · menus, options, engine gallery and the cloud titles
'use strict';
/* ---------- menu ---------- */
function trackSvg(def,w=70,h=36){   // small outline of the track for the track and cup buttons, oriented like the minimap
  const pts=new THREE.CatmullRomCurve3(def.pts.map(p=>new THREE.Vector3(p[0],0,p[1])),true,'catmullrom',0.5).getSpacedPoints(90);
  let a=1e9,b=-1e9,c=1e9,d=-1e9; for(const p of pts){ a=Math.min(a,p.x); b=Math.max(b,p.x); c=Math.min(c,p.z); d=Math.max(d,p.z); }
  const s=Math.min(70/(b-a),34/(d-c)), path=pts.map((p,j)=>(j?'L':'M')+(39-(p.x-(a+b)/2)*s).toFixed(1)+' '+(20-(p.z-(c+d)/2)*s).toFixed(1)).join('')+'Z';
  return '<svg viewBox="0 0 78 40" width="'+w+'" height="'+h+'" aria-hidden="true"><path d="'+path+'" fill="none" stroke="#fff" stroke-width="2.5" stroke-linejoin="round"/></svg>';
}
const charNum = c => /^\d+$/.test(c.num||'') ? +c.num : Infinity;
const orderedCharIndices = () => CHARS.map((_,i)=>i).sort((a,b)=>{
  const na=charNum(CHARS[a]), nb=charNum(CHARS[b]);
  return na!==nb ? na-nb : CHARS[a].name.localeCompare(CHARS[b].name);
});
function buildMenu(){
  const mxS=30.5, mnS=25;
  $('modes').innerHTML=MODES.map(m=>'<div class="mbtn" data-i="'+m.id+'"><b>'+m.name+'</b><span>'+m.tag+'</span></div>').join('');
  const sw=c=>{ const lbl=c.badge||c.num||'★'; return '<div class="sw'+(lbl.length>=3?' long':'')+'" style="background:#'+c.color.toString(16).padStart(6,'0')+(c.numFill?';color:'+c.numFill:'')+'">'+lbl+'</div>'; }, bar=v=>'<div class="bar"><i style="width:'+Math.round(clamp(v,0.05,1)*100)+'%"></i></div>';
  $('chars').innerHTML=orderedCharIndices().map(i=>{ const c=CHARS[i]; return '<div class="card" data-i="'+i+'">'+sw(c)+'<b>'+c.name+'</b></div>'; }).join('');   // sorted by number; data-i keeps the save-stable CHARS index
  const filterBtns = f => GAL_FILTERS.map(x=>'<div class="trk'+(x.id===f?' sel':'')+'" data-f="'+x.id+'">'+x.name+' <small>('+CHARS.filter(c=>engineMatches(c,x.id)).length+')</small></div>').join('');
  $('seasonList').innerHTML=TRACKS.map((t,i)=>'<div class="sitem"><i>'+(i+1)+'</i>'+trackSvg(t,58,30)+t.name+'</div>').join('');
  $('tracks').innerHTML=TRACKS.map((t,i)=>'<div class="trk tcard" data-i="'+i+'">'+trackSvg(t)+'<div>'+t.name+'</div><div class="dim tbest" id="tbest'+i+'"></div></div>').join('');
  $('cups').innerHTML=CUPS.map((c,i)=>'<div class="trk ccard" data-i="'+i+'"><b>'+c.icon+' '+c.name+'</b><div class="minis">'+c.tracks.map(ti=>trackSvg(TRACKS[ti],44,23)).join('')+'</div>'+
    '<div class="cnames">'+c.tracks.map(ti=>TRACKS[ti].name).join(' · ')+(c.roster==='ng'?' · Narrow-gauge rivals':'')+'</div><div class="ctro" id="ctro'+i+'"></div><div class="csave" id="csave'+i+'"></div></div>').join('');
  $('gfx').innerHTML='<div class="trk" data-i="real">Realistic</div><div class="trk" data-i="toon">Cartoon</div>';
  $('music').innerHTML='<div class="trk" data-i="on">🎵 On</div><div class="trk" data-i="off">🔇 Off</div>';
  for(const id of ['fxo','autoq','fpsc','swap']) $(id).innerHTML='<div class="trk" data-i="on">On</div><div class="trk" data-i="off">Off</div>';
  $('qual').innerHTML=['low','medium','high'].map(q=>'<div class="trk" data-i="'+q+'">'+q[0].toUpperCase()+q.slice(1)+'</div>').join('');
  $('camd').innerHTML=['Close','Normal','Far'].map((n,i)=>'<div class="trk" data-i="'+i+'">'+n+'</div>').join('');
  $('steer').innerHTML='<div class="trk" data-i="stick">Joystick</div><div class="trk" data-i="buttons">◀ ▶ Buttons</div><div class="trk" data-i="sides">Screen sides</div>';
  $('diffs').innerHTML=DIFFS.map((d,i)=>'<div class="trk" data-i="'+i+'">'+d.name+'</div>').join('');
  $('itemsPick').innerHTML='<div class="trk" data-i="on">On</div><div class="trk" data-i="off">Off</div>';
  $('mirrorPick').innerHTML='<div class="trk" data-i="on">On</div><div class="trk" data-i="off">Off</div>';
  const mark=()=>{
    document.querySelectorAll('#menu .mstep').forEach(e=>e.classList.toggle('on',e.id===STEP_IDS[menuStep]));
    document.querySelectorAll('#modes .mbtn').forEach(e=>e.classList.toggle('sel',e.dataset.i===mode));
    const mName=(MODES.find(m=>m.id===mode)||HOLLOW).name, c=CHARS[selChar];
    setTitle($('engTitle'), mName+' · choose your engine');
    setTitle($('trkTitle'), mode==='cup' ? 'Cup · choose a cup' : mode==='season' ? 'Season · '+TRACKS.length+' races' : mode==='arcade' ? 'Arcade · 6 knockout rounds' : mName+' · choose a track');
    $('engInfo').innerHTML=sw(c)+'<div><b>'+c.name+'</b><div class="kind">'+c.kind+'</div></div><div class="st">Speed'+bar((c.speed-mnS)/(mxS-mnS))+'Acceleration'+bar(c.acc/18)+'Handling'+bar((c.turn-1.2)/1.1)+'</div>';
    if(mode==='arcade'){
      $('seasonList').innerHTML=ARCADE_CUTS.map((cut,ri)=>'<div class="sitem"><i>R'+(ri+1)+'</i><b>'+(cut===1?'FINAL':'Top '+cut)+'</b><span>'+(ri===0?'8 racers':ARCADE_CUTS[ri-1]+' racers')+'</span></div>').join('');
      $('seasonList').style.display='flex';
    } else if(mode==='season'){
      $('seasonList').innerHTML=TRACKS.map((t,i)=>'<div class="sitem"><i>'+(i+1)+'</i>'+trackSvg(t,58,30)+t.name+'</div>').join('');
      $('seasonList').style.display='flex';
    } else $('seasonList').style.display='none';
    $('engFilters').innerHTML=filterBtns(engFilter);
    document.querySelectorAll('#chars .card').forEach(e=>{ const i=+e.dataset.i; e.hidden=!engineMatches(CHARS[i],engFilter); e.classList.toggle('sel',i===selChar); });
    document.querySelectorAll('#tracks .trk').forEach((e,i)=>e.classList.toggle('sel',i===selTrack));
    document.querySelectorAll('#diffs .trk').forEach((e,i)=>e.classList.toggle('sel',i===diff));
    document.querySelectorAll('#gfx .trk').forEach(e=>e.classList.toggle('sel',e.dataset.i===gfx));
    document.querySelectorAll('#music .trk').forEach(e=>e.classList.toggle('sel',(e.dataset.i==='on')===musicOn));
    document.querySelectorAll('#qual .trk').forEach(e=>e.classList.toggle('sel',e.dataset.i===settings.quality));
    for(const [id,k] of [['fxo','fx'],['autoq','autoQ'],['fpsc','fpsShow'],['swap','swap']]) document.querySelectorAll('#'+id+' .trk').forEach(e=>e.classList.toggle('sel',(e.dataset.i==='on')===settings[k]));
    document.querySelectorAll('#camd .trk').forEach(e=>e.classList.toggle('sel',+e.dataset.i===settings.cam));
    document.querySelectorAll('#steer .trk').forEach(e=>e.classList.toggle('sel',e.dataset.i===settings.steer));
    $('tctlNote').textContent=({stick:'Push the disc up to accelerate, down to brake, left or right to steer: the further, the more. A thumb near it grabs it.',
      sides:'Either half of the screen steers, the last thumb down deciding, and DRIFT keeps the turn of the thumb that moves onto it.'}[settings.steer]
      || 'A thumb near ◀ ▶ steers too, for the one on its side.')+' The buttons show where a race has them.';
    if($('tctl').style.display==='flex') $('game').className=touchClass()+' preview';   // the buttons follow the choice
    TRACKS.forEach((t,i)=>{ const r=getRec(i); $('tbest'+i).textContent=r?'🏆 '+fmt(r.total):'no record yet'; });
    $('tracks').style.display = (champ()||mode==='arcade') ? 'none' : 'flex';
    $('cups').style.display = mode==='cup' ? 'flex' : 'none';
    const svc=loadSeason('cup');
    document.querySelectorAll('#cups .ccard').forEach((e,i)=>e.classList.toggle('sel',i===selCup));
    CUPS.forEach((c,i)=>{ $('ctro'+i).textContent=DIFFS.map((d,di)=>{ const b=cupBest(i,di); return d.name+' '+(b&&b<=3?MEDALS[b-1]:'–'); }).join('  ');
      $('csave'+i).textContent = svc&&svc.cup===i ? '💾 race '+(svc.round+1)+' / '+svc.tracks.length+' saved' : ''; });
    $('raceOpts').style.display = mode==='trial' ? 'none' : 'flex';
    $('lapsOpt').style.display = mode==='arcade' ? 'none' : 'flex';
    $('rivalsOpt').style.display = mode==='arcade' ? 'none' : 'flex';
    $('itemsOpt').style.display = mode==='arcade' ? 'none' : 'flex';
    const nRiv=raceRivalCount(), lapWord=settings.laps===1?'lap':'laps';
    $('lapsVal').textContent=settings.laps; $('rivalsVal').textContent=nRiv===0?'Solo':nRiv;
    document.querySelectorAll('#itemsPick .trk').forEach(e=>e.classList.toggle('sel',(e.dataset.i==='on')===settings.items));
    document.querySelectorAll('#mirrorPick .trk').forEach(e=>e.classList.toggle('sel',(e.dataset.i==='on')===settings.mirror));
    $('mirrorOpt').style.display = mode==='single' ? 'flex' : 'none';
    $('weatherOpt').style.display = mode==='single' ? 'flex' : 'none';
    const wObj = WEATHERS.find(w=>w.id===settings.weather) || WEATHERS[0];
    $('weatherVal').textContent = wObj.name;
    $('lapsOpt').querySelector('.dec').disabled=settings.laps<=1;
    $('lapsOpt').querySelector('.inc').disabled=settings.laps>=MAX_LAPS;
    $('rivalsOpt').querySelector('.dec').disabled=nRiv<=(champ()?1:0);
    $('rivalsOpt').querySelector('.inc').disabled=nRiv>=CHARS.length-1;
    let d=(MODES.find(m=>m.id===mode)||HOLLOW).desc||'';
    if(mode==='single') d='One race ('+settings.laps+' '+lapWord+') on the track of your choice '+(nRiv?'against '+nRiv+' other engine'+(nRiv>1?'s':''):'solo')+(settings.items?'':' · no items')+(settings.mirror?' · mirror':'')+(settings.weather?' · '+wObj.name.toLowerCase():'')+'.';
    else if(mode==='cup'){ const cd=CUPS[selCup]; d='Four races ('+settings.laps+' '+lapWord+') '+(cd.roster==='ng'?'against the narrow-gauge Skarloey Railway engines':'against the same '+nRiv+' engine'+(nRiv>1?'s':''))+(settings.items?'':' · no items')+', saved after every race. '+(nRiv<3?'At least 3 rivals are needed for a trophy.':'Finish in the top three to win a trophy.'); }
    else if(mode==='season') d='A championship over all '+TRACKS.length+' tracks ('+settings.laps+' '+lapWord+', '+nRiv+' rival'+(nRiv>1?'s':'')+(settings.items?'':' · no items')+'), saved after every race.';
    else if(mode==='arcade'){ const ab=arcadeBest(diff); d='Six random tracks ('+ARCADE_LAPS+' laps each, items on). Cutoff shrinks every round: 8 → 6 → 5 → 4 → 3 → 2 finalists, with faster AI each round!'+(ab.round?' Best ('+DIFFS[diff].name+'): R'+ab.round+'/6'+(ab.wins?' · '+ab.wins+' 🏆':''):''); }
    else if(mode==='trial'){ const r=getRec(selTrack); d+=r ? ' Record on '+TRACKS[selTrack].name+': '+fmt(r.total)+' (best lap '+fmt(r.lap)+').' : ' No record yet on '+TRACKS[selTrack].name+'.'; }
    $('modeDesc').textContent=d;
    const sv=loadSeason('season');
    $('start').textContent = mode==='season' ? (sv?'NEW SEASON':'START SEASON') : mode==='cup' ? 'START '+CUPS[selCup].name.toUpperCase() : mode==='arcade' ? 'START ARCADE' : mode==='trial' ? 'START TIME TRIAL' : 'START RACE';
    $('resume').style.display = sv ? 'block' : 'none';
    $('resumeCup').style.display = svc ? 'block' : 'none';
    if(svc){ const rank=svc.roster.slice().sort((a,b)=>svc.pts[b]-svc.pts[a]).indexOf(svc.selChar)+1;
      $('resumeCup').textContent='▶ CONTINUE '+CUPS[svc.cup].name.toUpperCase()+' · Race\u00a0'+(svc.round+1)+'/'+svc.tracks.length+' · '+CHARS[svc.selChar].name+' · '+svc.pts[svc.selChar]+'\u00a0pts'+(svc.round>0?'\u00a0('+ord(rank)+')':''); }
    if(sv){ const rank=sv.roster.slice().sort((a,b)=>sv.pts[b]-sv.pts[a]).indexOf(sv.selChar)+1;
      $('resume').textContent='▶ CONTINUE SEASON · Race\u00a0'+(sv.round+1)+'/'+TRACKS.length+' · '+CHARS[sv.selChar].name+' · '+sv.pts[sv.selChar]+'\u00a0pts'+(sv.round>0?'\u00a0('+ord(rank)+')':''); }   // unbreakable spaces: a line breaks only between the parts
  };
  window.refreshMenu=mark;
  const pick=(id,sel,fn)=>{ $(id).onclick=e=>{ const c=e.target.closest(sel); if(!c) return; initAudio(); sfx.click(); fn(c.dataset.i); mark(); }; };
  pick('modes','.mbtn',i=>{ mode=i; setStep('engine'); });
  $('toTrack').onclick=()=>{ initAudio(); sfx.click(); setStep('track'); };
  document.querySelectorAll('#menu .back').forEach(b=>b.onclick=()=>{ initAudio(); sfx.click(); setStep(b.dataset.back); });
  pick('cups','.ccard',i=>{ selCup=+i; showMenuTrack(); });
  $('engFilters').onclick=e=>{ const t=e.target.closest('.trk'); if(!t) return; initAudio(); sfx.click(); engFilter=t.dataset.f;
    if(!engineMatches(CHARS[selChar],engFilter)){ const first=orderedCharIndices().find(i=>engineMatches(CHARS[i],engFilter)); if(first!=null){ selChar=first; showPreview(); } }
    mark(); };
  pick('chars','.card',i=>{ selChar=+i; showPreview(); sfx.select(CHARS[selChar]); });
  pick('tracks','.trk',i=>{ selTrack=+i; showMenuTrack(); });
  pick('diffs','.trk',i=>{ diff=+i; });
  pick('itemsPick','.trk',i=>{ settings.items=i==='on'; saveSettings(); });
  pick('mirrorPick','.trk',i=>{ settings.mirror=i==='on'; saveSettings(); buildWorld(menuTrack()); previewEngine=null; showPreview(); });
  $('weatherOpt').onclick=e=>{ const b=e.target.closest('button[data-d]'); if(!b) return; initAudio(); sfx.click();
    const cur=Math.max(0,WEATHER_IDS.indexOf(settings.weather));
    settings.weather=WEATHER_IDS[(cur+(+b.dataset.d)+WEATHER_IDS.length)%WEATHER_IDS.length];
    saveSettings(); buildWorld(menuTrack()); previewEngine=null; showPreview(); mark(); };
  $('lapsOpt').onclick=e=>{ const b=e.target.closest('button[data-d]'); if(!b||b.disabled) return; initAudio(); sfx.click(); settings.laps=clamp(settings.laps+(+b.dataset.d),1,MAX_LAPS); saveSettings(); mark(); };
  $('rivalsOpt').onclick=e=>{ const b=e.target.closest('button[data-d]'); if(!b||b.disabled) return; initAudio(); sfx.click(); settings.rivals=clamp(raceRivalCount()+(+b.dataset.d),champ()?1:0,CHARS.length-1); saveSettings(); mark(); };
  pick('gfx','.trk',i=>{ setGfx(i); buildWorld(menuTrack()); previewEngine=null; showPreview(); });
  pick('music','.trk',i=>{ setMusic(i); });
  pick('qual','.trk',i=>{ settings.quality=i; PERF.step=null; PERF.wt=PERF.wn=0; saveSettings(); applyQuality(); applyTone(); buildWorld(menuTrack()); previewEngine=null; showPreview(); });
  pick('camd','.trk',i=>{ settings.cam=+i; saveSettings(); });
  pick('steer','.trk',i=>{ settings.steer=i; saveSettings(); });
  pick('swap','.trk',i=>{ settings.swap=i==='on'; saveSettings(); });
  pick('fxo','.trk',i=>{ settings.fx=i==='on'; PERF.step=null; PERF.wt=PERF.wn=0; saveSettings(); });
  pick('autoq','.trk',i=>{ settings.autoQ=i==='on'; PERF.stuck=false; saveSettings(); });
  pick('fpsc','.trk',i=>{ settings.fpsShow=i==='on'; $('fps').hidden=!settings.fpsShow; saveSettings(); });
  mark(); syncMusicGain();
}
/* ---------- engine gallery ---------- */
const ENGINE_INFO = {
  Thomas: { cat:'tank',   bio:'Cheeky blue #1 tank engine with dipped footplate and side tanks. Well-balanced speed, acceleration, and cornering.', whistle:'Two-chime steam whistle · Double peep' },
  Percy:  { cat:'tank',   bio:'Plucky green #6 saddle-tank engine with short wheelbase. Lightest steam racer with brisk acceleration and tightest turns.', whistle:'High piping steam whistle · Quick double peep' },
  Nia:    { cat:'tank',   bio:'Cheerful orange #18 tank engine with Kenyan geometric side panels and cowcatcher. Nimble handling and strong acceleration.', whistle:'Bright two-chime steam whistle · Double toot' },
  James:  { cat:'tender', bio:'Proud scarlet #5 mixed-traffic tender engine with brass dome and spoked splashers. Strong top speed with balanced handling.', whistle:'Brassy two-chime steam whistle · Twin blast' },
  Gordon: { cat:'tender', bio:'Big blue #4 Pacific express engine with six-wheel tender. Blistering straight-line speed and heavy collision mass.', whistle:'Deep two-chime express whistle · Commanding double' },
  Henry:  { cat:'tender', bio:'Strong green #3 heavy-haul tender engine with Belpaire firebox. High top speed and steady weight through traffic.', whistle:'Robust single-pipe steam whistle · Two firm blasts' },
  Emily:  { cat:'tender', bio:'Elegant emerald Stirling Single with oversized driving wheels and open cab. Smooth cornering and lively acceleration.', whistle:'Crisp Stirling steam whistle · Sweeping double blast' },
  Toby:   { cat:'other',  bio:'Wise brown #7 wooden steam tram with grey sideplates and cowcatchers. Ultra-tight handling and rapid getaway.', whistle:'Swinging brass tram bell · Quad metallic ring' },
  Diesel: { cat:'other',  bio:'Devious black Class 08 diesel shunter with coupling rods and hazard aprons. Rapid top speed on a compact shunter frame.', whistle:'Class 08 dual-tone air horn · Sustained honk' },
  Kana:   { cat:'other',  bio:'High-speed purple electric bullet train with streamlined nose. Fastest top speed on the roster with sleek electric hum.', whistle:'Modern electric dual horn · Twin chime' },
  Edward: { cat:'tender', bio:'Kind, dependable blue #2 tender engine. Well-balanced mix of tender stability, smooth cornering, and brisk acceleration.', whistle:'Warm mellow steam whistle · Short & long blast' },
  Rosie:  { cat:'tank',   bio:'Energetic lavender-pink #37 tank engine with freckles, brass dome, and top headlamp. Snappy acceleration and agile handling.', whistle:'High bubbly two-chime whistle · Octave peep' },
  Rebecca:{ cat:'tender', bio:'Cheerful sunshine-yellow #22 Pacific in a Bulleid air-smoothed casing, with red lining and white-rimmed wheels. Big-engine speed, with livelier acceleration and handling than Gordon or Henry.', whistle:'Bright major-third chime · Hip, hip, hooray triple toot' },
  Lady:   { cat:'tank',   bio:'Graceful red-violet tank engine from the magic railroad, with gold lining, a gold smokebox and her name in gold on her tanks. Light, quick off the mark and nimble, trailing golden smoke.', whistle:'Sweet three-note chime with a sparkle of bells · Short & long call' },
  Duck:   { cat:'tank',   bio:'Proud green #8 Great Western pannier tank, with a copper-capped chimney, a tall brass safety-valve bonnet and orange-and-black lining. Steady and sure, with a good turn of speed for a tank engine.', whistle:'Clear Great Western whistle · Long & short call' },
  Oliver: { cat:'tank',   bio:'Plucky green #11 Great Western tank engine with short side tanks, a copper-capped chimney and a trailing wheel under his roomy cab. Light, lively off the mark and nimble in the bends.', whistle:'Swooping Great Western whistle · Short & long call' },
  Donald: { cat:'tender', bio:'Sturdy black #9 Scottish 0-6-0 tender engine from the Caledonian Railway, with red-and-white lining, a brass safety valve and red nameplates on his smokebox. Heavy, strong off the mark and steady through the bends.', whistle:'Hearty Scottish steam whistle · Firm double blast' },
  Bill:   { cat:'tank',   bio:'Mischievous yellow Sodor China Clay 0-4-0 saddle-tank twin, with red lining, brass fittings, S.C.C. cab lettering and red nameplates on his saddle tank. Quick off the mark with a cheeky touch more top speed than Ben.', whistle:'Bright high two-chime whistle · Double pip & blast' },
  Ben:    { cat:'tank',   bio:'Cheeky yellow Sodor China Clay 0-4-0 saddle-tank twin, identical to Bill save for his grin and nameplates. Light, brisk off the mark and the nimblest little twin through tight bends.', whistle:'Playful twin two-chime whistle · Short, long & pip' },
  Mavis:  { cat:'other',  bio:'Confident black Ffarquhar Quarry diesel tram with yellow-and-black wasp stripes, sideplates, cowcatchers and F.Q.C. cab lettering. Nimble for a diesel with brisk acceleration and steady cornering.', whistle:'Crisp quarry diesel dual horn · Confident double toot' },
  Cheston:{ cat:'tender', bio:'Wide-eyed teal 4-4-0 tender engine from Sodorland, built like Edward with oval buffers, a tall brass-capped funnel, three graduated brass whistles and bold CHESTON lettering on his tender.', whistle:'Haunting three-pipe steam whistle · Urgent short & long call' },
  Douglas:{ cat:'tender', bio:'Dependable black #10 Scottish 0-6-0 tender engine, Donald\'s twin from the Caledonian Railway, with red-and-white lining, a brass safety valve and red nameplates on his smokebox. Slightly livelier off the mark and nimbler through bends than Donald.', whistle:'Warm Scottish steam whistle · Short & sturdy blast' },
  'Chuff Captain':{ cat:'tender', bio:'Grim steel-grey LMS Black Five 4-6-0 unleashed with Shed 17, with rusted crimson lining, smokebox nameplates, heavy CAPTAIN tender lettering and murky smoke. Fierce express speed with stronger pull than Gordon.', whistle:'Deep tritone steam whistle · Brooding double blast' },
  Spencer:{ cat:'tender', bio:'Gleaming silver streamlined A4 Pacific with black lining and SPENCER lettering along his tender. Fastest top speed on the rails with massive express weight.', whistle:'Deep A4 two-chime whistle · Commanding double blast' },
  Hiro:   { cat:'tender', bio:'Noble black-and-gold Japanese 2-8-2 Mikado with gold-rimmed smoke deflectors, top headlamp, four driving axles and HIRO nameplates. Heavy, steady and powerful on long straights.', whistle:'Rich deep Mikado whistle · Long resonant double' },
  Salty:  { cat:'other',  bio:'Cheerful crimson BR Class 07 dockyard diesel shunter #2991 with coupling rods and hazard aprons. Nimble and lively off the mark with a booming harbour horn.', whistle:'Deep dockyard dual horn · Hearty double honk' },
  'Flying Scotsman':{ cat:'tender', bio:'World-famous apple-green LNER A3 Pacific #4472 with double water tender, smoke deflectors and brass fittings. Gordon\'s proud record-breaking brother.', whistle:'Noble A3 two-chime whistle · Commanding express blast' },
  Murdoch:{ cat:'tender', bio:'Colossal orange BR Standard 9F 2-10-0 heavy freight engine with ten driving wheels and smoke deflectors. Huge momentum and unstoppable pull on long straights.', whistle:'Deep heavy freight whistle · Long booming double' },
  Stepney:{ cat:'tank',   bio:'Lively golden-yellow LB&SCR Terrier 0-6-0T #55 from the Bluebell Railway with copper-capped chimney and brass dome. Quick and nimble on tight bends.', whistle:'Bright Terrier chime whistle · Cheerful double peep' },
  Stanley:{ cat:'tank',   bio:'Strong silver saddle-tank engine with scarlet lining and wheels. Popular, steady and well-balanced across every Sodor circuit.', whistle:'Clear two-chime whistle · Friendly double blast' },
  Charlie:{ cat:'tank',   bio:'Energetic purple 0-6-0 tank engine #14 with yellow lining who loves jokes and fast corners. Light and playful off the mark.', whistle:'High bouncy chime whistle · Triple cheeky peep' },
  Whiff:  { cat:'tank',   bio:'Hard-working dark-green 2-2-4 tank engine #66 wearing round spectacles. Nimble handling and eager acceleration through twisty bends.', whistle:'Warm two-chime whistle · Crisp double peep' },
  Harvey: { cat:'tank',   bio:'Unique maroon crane tank engine #27 carrying a working boom crane on his boiler. Steady, sturdy and impossible to miss on the rails.', whistle:'Sturdy brass whistle · Firm double blast' },
  Daisy:  { cat:'other',  bio:'Sleek BR green diesel railcar with cream stripes, long passenger body and yellow warning front. Smooth express pace with confident poise.', whistle:'Refined railcar horn · Smooth double toot' },
  Skarloey:{ cat:'tank',  bio:'Wise little crimson narrow-gauge engine #1 of the Skarloey Railway. Ultra-light and exceptionally nimble around hairpin turns.', whistle:'Bright narrow-gauge whistle · Crisp double peep' },
  Rheneas:{ cat:'tank',   bio:'Dependable vermilion narrow-gauge engine #2 of the Skarloey Railway. Plucky, lively and quick to recover after tight corners.', whistle:'Cheerful narrow-gauge whistle · Double blast' },
  'Sir Handel':{ cat:'tank', bio:'Proud royal-blue narrow-gauge engine #3 with red lining and brass fittings. Crisp acceleration with express flair for his size.', whistle:'Sharp narrow-gauge whistle · Assertive double' },
  'Peter Sam':{ cat:'tank', bio:'Eager emerald narrow-gauge engine #4 fitted with a flat-oval Giesl funnel. Quick getaway and sparkling agility through bends.', whistle:'Peppy narrow-gauge whistle · Short & long peep' },
  Rusty:  { cat:'other',  bio:'Friendly orange narrow-gauge diesel #5 with open cab and yellow handrails. Sharpest cornering on the entire roster.', whistle:'Compact diesel horn · Snappy double toot' },
  Duncan: { cat:'tank',   bio:'Fiery yellow narrow-gauge engine #6 with a bold personality. Strong top speed for a narrow-gauge racer.', whistle:'Blunt narrow-gauge whistle · Loud double blast' },
  'Diesel 10':{ cat:'other', bio:'Menacing olive-tan BR Class 42 hydraulic diesel armed with his roof-mounted claw Pinchy. Brutal top speed and massive ramming weight.', whistle:'Deep growling Warship horn · Threatening double blast' },
  Molly:  { cat:'tender', bio:'Kind, shy sunshine-yellow GER Claud Hamilton 4-4-0 tender engine with crimson-and-bronze lining, a white cab roof and brass dome. Smooth, balanced express handling.', whistle:'Warm melodic two-tone whistle · Gentle double blast' },
  Neville:{ cat:'tender', bio:'Friendly, enthusiastic black SR Bulleid Q1 Class 0-6-0 austerity engine #33010 with a boxy chamfered boiler casing and exposed wheels. Sturdy pull and dependable handling.', whistle:'Bright swooping Q1 whistle · Short & long call' },
  Timothy:{ cat:'tank',   bio:'Ghostly silver-white E2 tank engine #0 unlocked by entering Lantern Hollow. Swift, eerie and trailing pale spectral steam.', whistle:'Haunting tritone ghost whistle · Echoing eerie wail' },
  ONE:    { cat:'tank',   bio:'Corrupted void-black mirror of #1 from the Coldy Fell simulation, lined in glitching crimson with staring red eyes. Blistering speed and unsettling agility.', whistle:'Distorted minor-second mirror chime · Warped broken call' },
  Robert: { cat:'tank',   bio:'Robert Whitmore — a weathered steel-blue E2 tank engine trapped inside the Coldy Fell railway and renamed #1. Earnest, nimble and quick off the mark.', whistle:'Plaintive minor-third steam whistle · Short & long plea' },
  Angus:  { cat:'tender', bio:'Brooding soot-olive 4-4-0 tender engine encountered on the Coldy Fell line, notorious for his cruel jokes about missing engines. Heavy momentum and fierce top speed.', whistle:'Mocking tritone whistle · Staccato triple laugh' },
};
const GAL_FILTERS = [{id:'all',name:'All'},{id:'tank',name:'Tank'},{id:'tender',name:'Tender'},{id:'other',name:'Diesel / Tram'},{id:'ng',name:'Narrow-gauge'}];
const engineMatches = (c, f) => {
  if(f==='all') return true;
  if(f==='ng') return !!(c.ng || c.ngDiesel);
  if(f==='tank') return c.type==='steam' && !c.tender && !c.ng && !c.tram;
  if(f==='tender') return c.type==='steam' && !!c.tender;
  if(f==='other') return c.type!=='steam' || !!c.tram;
  return true;
};
const galCache = {}, galMass = {};
let galFilter = 'all', engFilter = 'all', galTimer = 0;
function voiceSummary(c){
  const v = VOICE[c.name]; if(!v) return '';
  if(v.bell) return '3828 / 3889 Hz brass bell partials';
  const list = (v.pipes||v.horn||[]).map(p=>p[0]).join(' + ');
  return list + ' Hz';
}
const PENDING_IMG = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
let galJob = null;
function makeGalleryStage(){
  const gs = new THREE.Scene();
  gs.background = new THREE.Color(C(gfx==='real' ? 0x5c8dc8 : 0x73beff));
  gs.environment = scene.environment;
  gs.add(new THREE.HemisphereLight(0xffffff, C(0x66686e), 0.72));
  const dl = new THREE.DirectionalLight(C(0xfff4de), gfx==='real' ? 1.2 : 1.0);
  dl.position.set(5, 8, 7); gs.add(dl);
  const bed = mesh(new THREE.PlaneGeometry(14, 8), new THREE.MeshLambertMaterial({map:gfx==='real'?getBallastTex():roadTex}), 0, 0.02, 0, gs);
  bed.rotation.x = -Math.PI/2;
  const gc = new THREE.PerspectiveCamera(34, 320/200, 0.2, 60);
  const prevPR = renderer.getPixelRatio(), prevSH = renderer.shadowMap.enabled;
  renderer.shadowMap.enabled = false; renderer.setPixelRatio(1); renderer.setSize(320, 200, false);
  const tmp = document.createElement('canvas'); tmp.width = 320; tmp.height = 200;
  return { gs, gc, prevPR, prevSH, tmp, ctx:tmp.getContext('2d'), built:[] };
}
function finishGalleryStage(j){
  for(const m of j.built){ j.gs.remove(m); freeTree(m); }
  freeTree(j.gs);
  renderer.shadowMap.enabled = j.prevSH; renderer.setPixelRatio(j.prevPR); applyQuality();
  renderer.render(scene, camera);
}
function drawGalleryPortrait(j, e){
  const k = e.name + '|' + gfx;
  const m = buildEngine(e); j.gs.add(m); j.built.push(m);
  const len = m.userData.len || 4; galMass[e.name] = len;
  if(!galCache[k]){
    if(renderer.domElement.width!==320||renderer.domElement.height!==200){ renderer.setPixelRatio(1); renderer.setSize(320, 200, false); }
    const d = 2.6 + len * 0.88;
    j.gc.position.set(d * 0.68, 1.35 + d * 0.26, d * 0.86);
    j.gc.lookAt(0, 1.15 * e.scale, 0);
    renderer.render(j.gs, j.gc);
    j.ctx.drawImage(renderer.domElement, 0, 0);
    galCache[k] = j.tmp.toDataURL('image/jpeg', 0.88);
  }
  m.visible = false;   // keep materials alive until finished so three.js does not delete and recompile shaders per engine
  return galCache[k];
}
function stopGalleryJob(){
  if(!galJob) return;
  const j = galJob; galJob = null;
  if(j.raf) cancelAnimationFrame(j.raf);
  if(j.stage) finishGalleryStage(j.stage);
}
function ensureGalleryPortraits(){
  stopGalleryJob();
  if(!CHARS.some(c=>!galCache[c.name+'|'+gfx])) return;
  const j = makeGalleryStage();
  for(const e of CHARS) drawGalleryPortrait(j, e);
  finishGalleryStage(j);
}
function startGalleryJob(){
  if(galJob && galJob.gfx===gfx) return;
  stopGalleryJob();
  const queue = [];
  for(let i=0;i<CHARS.length;i++) if(!galCache[CHARS[i].name+'|'+gfx]) queue.push(i);
  if(!queue.length) return;
  // render the currently selected engine first so it appears immediately
  const si = queue.indexOf(selChar); if(si>0){ queue.splice(si,1); queue.unshift(selChar); }
  const j = { gfx, queue, raf:0, stage:null }; galJob = j;
  const step = () => {
    if(galJob!==j) return;
    if($('gallery').style.display!=='flex' || j.gfx!==gfx){ stopGalleryJob(); return; }
    if(!j.stage) j.stage = makeGalleryStage();   // build the stage on the first animation frame so the gallery paints before any WebGL work
    const i = j.queue.shift(), c = CHARS[i], src = drawGalleryPortrait(j.stage, c);
    const card = $('galGrid').querySelector('.gcard[data-i="'+i+'"]');
    if(card){
      const img = card.querySelector('img.gimg');
      if(img){ img.src = src; img.classList.remove('pending'); }
      const len = galMass[c.name] || 4.2, wt = len<3.9?'Light':len>5.0?'Heavy':'Medium';
      const wBar = card.querySelector('.wbar'), wVal = card.querySelector('.wval');
      if(wBar) wBar.style.width = Math.round(clamp((len-3.0)/4.2,0.05,1)*100)+'%';
      if(wVal) wVal.textContent = wt;
    }
    if(j.queue.length) j.raf = requestAnimationFrame(step);
    else stopGalleryJob();
  };
  j.raf = requestAnimationFrame(step);
}
function playGalleryWhistle(i){
  const c = CHARS[i]; if(!c) return;
  initAudio(); engineWhistle(c);
  document.querySelectorAll('#galGrid .gcard').forEach(el=>el.classList.remove('playing'));
  const card = $('galGrid').querySelector('.gcard[data-i="'+i+'"]');
  if(card) card.classList.add('playing');
  clearTimeout(galTimer);
  const pat = (VOICE[c.name]&&VOICE[c.name].pat) || [[0,0.55]];
  const last = pat[pat.length-1];
  galTimer = setTimeout(()=>{ if(card) card.classList.remove('playing'); }, Math.round((last[0]+last[1]+0.35)*1000));
}
function renderGallery(progressive=false){
  if(!progressive) ensureGalleryPortraits();
  $('galTop').innerHTML = GAL_FILTERS.map(f=>'<div class="trk'+(f.id===galFilter?' sel':'')+'" data-f="'+f.id+'">'+f.name+' <small>('+CHARS.filter(c=>engineMatches(c,f.id)).length+')</small></div>').join('');
  const mxS=30.5, mnS=25, bar=(v,col='#6f6',cls='')=>'<div class="bar"><i'+(cls?' class="'+cls+'"':'')+' style="width:'+Math.round(clamp(v,0.05,1)*100)+'%;background:'+col+'"></i></div>';
  $('galGrid').innerHTML = orderedCharIndices().map(i=>{
    const c = CHARS[i];
    const info = ENGINE_INFO[c.name] || {cat:'tank', bio:'', whistle:''};
    if(!engineMatches(c, galFilter)) return '';
    const src = galCache[c.name+'|'+gfx], pending = !src;
    const len = galMass[c.name] || (c.tender ? 5.2 : 3.8) * (c.scale||1), wt = len<3.9?'Light':len>5.0?'Heavy':'Medium';
    const kmh = Math.round(c.speed * 3.2), hex = '#'+c.color.toString(16).padStart(6,'0'), lbl = c.badge||c.num||'★';
    return '<div class="gcard'+(i===selChar?' sel':'')+'" data-i="'+i+'">'
      +'<div class="ghead"><div class="sw'+(lbl.length>=3?' long':'')+'" style="background:'+hex+(c.numFill?';color:'+c.numFill:'')+'">'+lbl+'</div><div class="gtitle"><b>'+esc(c.name)+'</b><span>'+esc(c.kind)+'</span></div><span class="gtag">Selected</span></div>'
      +'<div class="gimg-wrap" data-act="view"><img class="gimg'+(pending?' pending':'')+'" src="'+(src||PENDING_IMG)+'" alt="'+esc(c.name)+'"><span class="g360">↻ 360°</span></div>'
      +'<p class="gbio">'+esc(info.bio)+'</p>'
      +'<div class="gstats"><span>Speed</span>'+bar((c.speed-mnS)/(mxS-mnS))+'<span class="val">'+kmh+' km/h</span>'
      +'<span>Accel</span>'+bar(c.acc/18)+'<span class="val">'+c.acc+'</span>'
      +'<span>Handling</span>'+bar((c.turn-1.2)/1.1)+'<span class="val">'+c.turn.toFixed(2)+'</span>'
      +'<span>Weight</span>'+bar((len-3.0)/4.2,'#4cc9ff','wbar')+'<span class="val wval">'+wt+'</span></div>'
      +'<div class="gwhis"><div class="gwrow"><div class="gwinfo"><b>'+esc(info.whistle)+'</b><span>'+esc(voiceSummary(c))+'</span></div><div class="gwbars" aria-hidden="true"><i></i><i></i><i></i><i></i></div></div></div>'
      +'<div class="gfoot"><button class="gbtn wh" type="button" data-act="whistle">🔊 Whistle</button><button class="gbtn pick" type="button" data-act="pick">'+(i===selChar?'✓ Selected':'Select')+'</button></div>'
      +'</div>';
  }).join('');
}
function showGallery(progressive=false){ galFilter='all'; renderGallery(progressive); $('gallery').style.display='flex'; $('gallery').scrollTop=0; syncClouds(); if(progressive) startGalleryJob(); }
/* ---------- 360° rotating engine viewer ---------- */
let galView = null;
function renderGalViewInfo(i){
  const c = CHARS[i], info = ENGINE_INFO[c.name] || {cat:'tank', bio:'', whistle:''};
  const lbl = c.badge||c.num||'★', hex = '#'+c.color.toString(16).padStart(6,'0');
  const swEl = $('gvSw'); swEl.textContent = lbl; swEl.className = 'sw'+(lbl.length>=3?' long':'');
  swEl.style.background = hex; swEl.style.color = c.numFill || '';
  $('gvName').textContent = c.name; $('gvKind').textContent = c.kind;
  $('gvBio').textContent = info.bio;
  const len = galMass[c.name] || (c.tender ? 5.2 : 3.8) * (c.scale||1), wt = len<3.9?'Light':len>5.0?'Heavy':'Medium';
  const mxS=30.5, mnS=25, kmh = Math.round(c.speed*3.2);
  const row=(k,v,txt,col='#6f6')=>'<div class="gvr"><span>'+k+'</span><div class="bar"><i style="width:'+Math.round(clamp(v,0.05,1)*100)+'%;background:'+col+'"></i></div><b>'+txt+'</b></div>';
  $('gvStats').innerHTML = row('Speed',(c.speed-mnS)/(mxS-mnS),kmh+' km/h')+row('Accel',c.acc/18,String(c.acc))+row('Turn',(c.turn-1.2)/1.1,c.turn.toFixed(2))+row('Weight',(len-3.0)/4.2,wt,'#4cc9ff');
  $('gvPick').textContent = i===selChar ? '✓ Selected' : 'Select';
}
function drawGalView(v){
  if(!v || !v.model) return;
  v.model.rotation.y = v.angle;
  const d = 2.9 + v.len * 0.90;
  v.gc.position.set(0, 1.45 + d * 0.22, d);
  v.gc.lookAt(0, 1.08 * v.scale, 0);
  if(renderer.domElement.width!==v.W||renderer.domElement.height!==v.H){ renderer.setPixelRatio(1); renderer.setSize(v.W, v.H, false); }
  renderer.render(v.gs, v.gc);
  const el = renderer.domElement;
  v.ctx.clearRect(0, 0, v.W, v.H);
  v.ctx.drawImage(el, 0, 0, el.width, el.height, 0, 0, v.W, v.H);
}
function loadGalViewEngine(v, i){
  if(v.model){ v.gs.remove(v.model); freeTree(v.model); v.model = null; }
  v.i = i;
  const c = CHARS[i], m = buildEngine(c);
  v.gs.add(m); v.model = m; v.len = m.userData.len || 4; v.scale = c.scale || 1;
  galMass[c.name] = v.len;
  renderGalViewInfo(i);
  drawGalView(v);
}
function openGalView(i){
  stopGalleryJob();
  closeGalView();
  const canvas = $('galCanvas'), W = canvas.width, H = canvas.height;
  const gs = new THREE.Scene();
  gs.background = new THREE.Color(C(gfx==='real' ? 0x5c8dc8 : 0x73beff));
  gs.environment = scene.environment;
  gs.add(new THREE.HemisphereLight(0xffffff, C(0x66686e), 0.76));
  const dl = new THREE.DirectionalLight(C(0xfff4de), gfx==='real' ? 1.25 : 1.0);
  dl.position.set(5, 8, 7); gs.add(dl);
  const bed = mesh(new THREE.CylinderGeometry(4.6, 5.0, 0.22, 48), new THREE.MeshLambertMaterial({map:gfx==='real'?getBallastTex():roadTex}), 0, -0.09, 0, gs);
  const gc = new THREE.PerspectiveCamera(32, W/H, 0.2, 60);
  const prevPR = renderer.getPixelRatio(), prevSH = renderer.shadowMap.enabled;
  renderer.shadowMap.enabled = false; renderer.setPixelRatio(1); renderer.setSize(W, H, false);
  const v = { i, gs, gc, bed, model:null, len:4, scale:1, angle:0.65, spin:true, drag:false, lastX:0, t:performance.now(), raf:0, prevPR, prevSH, W, H, ctx:canvas.getContext('2d') };
  galView = v;
  $('gvSpin').textContent = '⏸ Pause';
  $('galView').style.display = 'flex';
  loadGalViewEngine(v, i);
  const tick = (now) => {
    if(galView !== v) return;
    const dt = Math.min(0.05, Math.max(0, (now - v.t) / 1000)); v.t = now;
    if(v.spin && !v.drag) v.angle += dt * 0.65;
    animEngine(v.model, 0, 0, now / 1000);
    drawGalView(v);
    v.raf = requestAnimationFrame(tick);
  };
  v.raf = requestAnimationFrame(tick);
}
function closeGalView(){
  if(!galView) return;
  const v = galView; galView = null;
  if(v.raf) cancelAnimationFrame(v.raf);
  if(v.model){ v.gs.remove(v.model); freeTree(v.model); }
  freeTree(v.gs);
  renderer.shadowMap.enabled = v.prevSH; renderer.setPixelRatio(v.prevPR); applyQuality();
  renderer.render(scene, camera);
  $('galView').style.display = 'none';
  if($('gallery').style.display==='flex') startGalleryJob();
}
function stepGalView(dir){
  if(!galView) return;
  const ord = orderedCharIndices().filter(i=>engineMatches(CHARS[i], galFilter));
  if(!ord.length) return;
  const at = Math.max(0, ord.indexOf(galView.i));
  loadGalViewEngine(galView, ord[(at + dir + ord.length) % ord.length]);
}
$('galCanvas').onpointerdown=e=>{ if(!galView) return; galView.drag=true; galView.lastX=e.clientX; try{ $('galCanvas').setPointerCapture(e.pointerId); }catch(_){} };
$('galCanvas').onpointermove=e=>{ if(!galView||!galView.drag) return; galView.angle+=(e.clientX-galView.lastX)*0.012; galView.lastX=e.clientX; };
$('galCanvas').onpointerup=$('galCanvas').onpointercancel=()=>{ if(galView) galView.drag=false; };
$('gvPrev').onclick=()=>{ initAudio(); sfx.click(); stepGalView(-1); };
$('gvNext').onclick=()=>{ initAudio(); sfx.click(); stepGalView(1); };
$('gvSpin').onclick=()=>{ if(!galView) return; initAudio(); sfx.click(); galView.spin=!galView.spin; $('gvSpin').textContent=galView.spin?'⏸ Pause':'▶ Rotate'; };
$('gvWhistle').onclick=()=>{ if(galView) playGalleryWhistle(galView.i); };
$('gvPick').onclick=()=>{ if(!galView) return; initAudio(); sfx.click(); selChar=galView.i; showPreview(); if(window.refreshMenu) refreshMenu();
  renderGalViewInfo(galView.i);
  document.querySelectorAll('#galGrid .gcard').forEach(el=>{ const me=+el.dataset.i===selChar; el.classList.toggle('sel',me); const b=el.querySelector('.gbtn.pick'); if(b) b.textContent=me?'✓ Selected':'Select'; }); };
$('gvClose').onclick=()=>{ initAudio(); sfx.click(); closeGalView(); };
$('galView').onclick=e=>{ if(e.target===$('galView')) closeGalView(); };

$('musicBtn').onclick=e=>{ e.stopPropagation(); toggleMusic(); };
$('galBtn').onclick=()=>{ initAudio(); sfx.click(); showGallery(true); };
$('galClose').onclick=()=>{ closeGalView(); $('gallery').style.display='none'; stopGalleryJob(); };
$('galTop').onclick=e=>{ const t=e.target.closest('.trk'); if(!t) return; initAudio(); sfx.click(); galFilter=t.dataset.f; renderGallery(!!galJob); };
$('galGrid').onclick=e=>{
  const act=e.target.closest('[data-act]'), card=e.target.closest('.gcard');
  if(!act||!card) return;
  const i=+card.dataset.i;
  if(act.dataset.act==='view'){ initAudio(); sfx.click(); openGalView(i); }
  else if(act.dataset.act==='whistle') playGalleryWhistle(i);
  else if(act.dataset.act==='pick'){ initAudio(); sfx.click(); selChar=i; showPreview(); if(window.refreshMenu) refreshMenu();
    document.querySelectorAll('#galGrid .gcard').forEach(el=>{ const me=+el.dataset.i===selChar; el.classList.toggle('sel',me); const b=el.querySelector('.gbtn.pick'); if(b) b.textContent=me?'✓ Selected':'Select'; }); }
};
$('hofBtn').onclick=()=>{ initAudio(); showHof(selTrack, hofKind()); }; $('hofClose').onclick=()=>{ $('hof').style.display='none'; };
$('hofTracks').onclick=e=>{ const c=e.target.closest('.trk'); if(c) showHof(+c.dataset.i); };
$('hofKinds').onclick=e=>{ const c=e.target.closest('.trk'); if(c) showHof(hofTrack, c.dataset.i); };
function showAch(){
  const n=ACHS.filter(a=>achData[a.id]).length;
  $('achSum').textContent = n+' / '+ACHS.length+' unlocked';
  $('achList').innerHTML = ACHS.map(a=>{ const d=achData[a.id]; return '<div class="acard'+(d?' done':'')+'"><i>'+a.icon+'</i><div><b>'+esc(a.name)+'</b><span>'+esc(a.desc)+'</span>'+(d?'<small>Unlocked '+esc(d)+'</small>':'<small class="dim">Locked</small>')+'</div></div>'; }).join('');
  $('ach').style.display='flex'; $('ach').scrollTop=0; syncClouds();
}
$('achBtn').onclick=()=>{ initAudio(); sfx.click(); showAch(); }; $('achClose').onclick=()=>{ $('ach').style.display='none'; };
let jukeUI='normal';
function renderJuke(){
  const modeSel = jukeTrack===-2 ? 'stop' : jukeUI;
  $('jukeMode').innerHTML='<div class="trk'+(modeSel==='normal'?' sel':'')+'" data-m="normal">Normal tempo</div><div class="trk'+(modeSel==='final'?' sel':'')+'" data-m="final">Final lap</div><div class="trk'+(modeSel==='stop'?' sel':'')+'" data-m="stop">■ Stop</div>';
  const rows=[{ti:-1, name:'Menu Theme', style:'Recorded folk theme'}];
  TRACKS.forEach((t,i)=>rows.push({ti:i, name:t.name, style:t.style&&t.style.horror?'Horror drone':(STYLE_LABELS[i]||'Synth')}));
  $('jukeList').innerHTML=rows.map(r=>{ const on=jukeTrack===r.ti; return '<button type="button" class="jbtn'+(on?' sel':'')+'" data-ti="'+r.ti+'"><b>'+(on?'♪ ':'')+esc(r.name)+'</b><span>'+esc(r.style)+'</span></button>'; }).join('');
}
function showJuke(){ renderJuke(); $('juke').style.display='flex'; $('juke').scrollTop=0; syncClouds(); }
$('jukeBtn').onclick=()=>{ initAudio(); sfx.click(); showJuke(); };
$('jukeClose').onclick=()=>{ stopJukebox(); $('juke').style.display='none'; };
$('jukeMode').onclick=e=>{ const t=e.target.closest('.trk'); if(!t) return; initAudio(); sfx.click();
  if(t.dataset.m==='stop') silenceJukebox(); else { jukeUI=t.dataset.m; if(jukeTrack===-2) stopJukebox(); else if(jukeTrack!==null&&jukeTrack>=0) setJukebox(jukeTrack, jukeUI==='final'); }
  renderJuke(); };
$('jukeList').onclick=e=>{ const b=e.target.closest('.jbtn'); if(!b) return; initAudio(); sfx.click();
  const ti=+b.dataset.ti; if(jukeTrack===ti) silenceJukebox(); else setJukebox(ti, jukeUI==='final'); renderJuke(); };
try{ $('who').value=localStorage.getItem('ssr_name')||''; }catch(e){}
$('who').oninput=()=>{ try{ localStorage.setItem('ssr_name',$('who').value); }catch(e){} };
$('start').onclick=beginFromMenu; $('resume').onclick=()=>continueSeason('season'); $('resumeCup').onclick=()=>continueSeason('cup'); $('again').onclick=nextAction; $('back').onclick=toMenu;
addEventListener('pointerdown',e=>{ if(e.pointerType==='touch') touchMode=true; padInUse=false; if(e.target!==$('musicBtn')) initAudio(); navReset(); syncSoundHint(); });
function keyLetter(e){   // the letter a key types, so that M is M on a French keyboard too; on another alphabet (or when the browser does not say), the letter at its place
  const k=(e.key||'').toLowerCase(), at=/^Key[A-Z]$/.test(e.code||'')?e.code.slice(3).toLowerCase():'';
  return /^[a-z]$/.test(k) ? k : (!k||k==='unidentified'||(k.length===1&&k>'\x7f')) ? at : '';   // past ASCII on a letter key: another alphabet; a comma or the like is no letter
}
function showKeyLetters(){   // the driving keys as this keyboard has them (ZQSD on a French one), where the browser tells: they go by their place
  const kb=navigator.keyboard, show=w=>document.querySelectorAll('.wasd').forEach(el=>el.textContent=w);
  if(!kb||!kb.getLayoutMap){ show('WASD'); return Promise.resolve(); }
  return kb.getLayoutMap().then(m=>{ const w=['KeyW','KeyA','KeyS','KeyD'].map(c=>(m.get(c)||'').toUpperCase()).join(''); show(/^[A-Z]{4}$/.test(w)?w:'WASD'); }, ()=>show('WASD'));
}
showKeyLetters();
addEventListener('keydown',e=>{
  const tag=e.target&&e.target.tagName, arrow={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.code], l=keyLetter(e);
  if(tag==='INPUT'&&e.target.type!=='range'){ if(e.code==='Enter') e.target.blur(); return; }
  initAudio(); touchMode=false; padInUse=false; syncSoundHint();
  if(l==='m'&&!e.repeat){ toggleMusic(); return; }
  if(openOverlay()){   // a page over the menu: the arrows go from line to line, Enter presses, Escape closes
    if(arrow){ e.preventDefault(); navMove(...arrow); }
    else if(e.code==='Escape'){ e.preventDefault(); closeOverlay(); }
    else if(e.code==='Enter'&&tag!=='BUTTON'){ e.preventDefault(); if(!e.repeat) navEnter(); }   // a button reached with Tab presses itself; a held Enter presses once
    return;
  }
  keys[e.code]=true; if(l==='c') keys.look=e.code;   // C looks back while held: the key that typed it lets go
  if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space','Enter'].includes(e.code)) e.preventDefault();   // Enter would also click a focused button
  if(state==='menu'){
    if(e.code==='Enter'){ if(!e.repeat) navEnter(); }
    else if(e.code==='Escape'||e.code==='Backspace'){ if(!e.repeat) menuBack(); }
    else if(l==='h'&&!e.repeat) playerWhistle();
    else if(arrow) navMove(...arrow);
  } else if(state==='race'){
    if(e.repeat) return;
    if($('results').style.display==='flex'){ if(e.code==='Enter') nextAction(); else if(e.code==='Escape') toMenu(); return; }
    if(e.code==='Escape'||l==='p'){ setPaused(!paused); return; }
    if(paused){ if(e.code==='Enter') navEnter(); else if(arrow) navMove(...arrow); return; }
    if(e.code==='Space') playerItem(); else if(l==='r') playerReset(); else if(l==='h') playerWhistle();
  }
});
addEventListener('keyup',e=>{ keys[e.code]=false; if(keys.look===e.code) keys.look=false; });
addEventListener('blur',()=>{ for(const k in keys) keys[k]=false; touchHeld.clear(); steerHeld.clear(); steerKeep.held=null; for(const k in touch) touch[k]=false; stickHeld.clear(); syncStick(); if(state==='race'&&!paused) setPaused(true); });   // pause when the window loses focus
let hiddenSuspend=false;   // the sound was stopped because the page was hidden, so it comes back with the page
if(document.addEventListener) document.addEventListener('visibilitychange',()=>{   // a hidden page pauses the race and makes no sound (the menu's music, the results)
  if(document.hidden&&state==='race'&&!paused) setPaused(true);
  if(!AC||audioClock!==null) return;
  const quiet=p=>{ if(p&&p.catch) p.catch(()=>{}); };
  if(document.hidden&&AC.state==='running'){ hiddenSuspend=true; quiet(AC.suspend()); }
  else if(!document.hidden&&hiddenSuspend){ hiddenSuspend=false; quiet(AC.resume()); }
});
addEventListener('gamepadconnected',()=>{ touchMode=false; if(state==='race'){ if(paused) $('pWhy').textContent='🎮 Controller connected'; else toast('🎮 Controller connected',1.5); } });
addEventListener('gamepaddisconnected',()=>{   // the controller in use gone during a race (flat battery, cable out): pause until it is back or the keyboard takes over
  padPrev=[];
  if(state==='race'){ if(padInUse) setPaused(true,'🎮 Controller disconnected'); if(!paused) toast('🎮 Controller disconnected',2); }
  padInUse=false; syncSoundHint();
});
function syncSoundHint(){   // browsers start the sound after a key, a click or a touch, never a controller: the home screen says so to someone playing with one
  const ua=navigator.userActivation, h=$('soundHint');
  const blocked=padInUse&&!!AC&&AC.state!=='running'&&audioClock===null&&!hiddenSuspend&&!(ua&&ua.hasBeenActive);
  if(h&&h.hidden===blocked) h.hidden=!blocked;
}
const PAIR={drift:'brake', brake:'drift'};   // a finger slides from one button of a pair to the other
/* Steering on a touch screen: each finger on a steering surface turns to its side of the surface's middle line, the last one down
   deciding, and changes side as it slides across the line. The surface is the pad under ◀ ▶, larger than them and parted between
   the two, so that a thumb need not hit either; or with Touch steering on Screen sides, the race's whole 3D view, parted in the
   middle. There, DRIFT keeps the turn going (the turn of the last steering thumb, lifted while DRIFT is held or up to 0.4 s before
   it), so that the thumb that steers can press it: DRIFT is on the right, and drifting needs a turn */
const sides = () => settings.steer==='sides', steerKeep = {side:null, at:-1e9, held:null};
function syncTouch(){
  for(const k in touch) touch[k]=false; for(const k of touchHeld.values()) touch[k]=true;
  if(!touch.drift) steerKeep.held=null;   // the kept turn goes with DRIFT
  const side=[...steerHeld.values()].pop()||steerKeep.held; if(side) touch[side]=true;
  document.querySelectorAll('#touch .tb').forEach(el=>el.classList.toggle('on',!!touch[el.dataset.k]));   // what steers or is held lights up
}
function steerLifted(side){ if(sides()&&!steerHeld.size){ steerKeep.side=side; steerKeep.at=performance.now(); if(touch.drift) steerKeep.held=side; } }
function driftPressed(){ if(sides()&&!steerHeld.size&&performance.now()-steerKeep.at<400) steerKeep.held=steerKeep.side; }
function steerSurface(el, on, middle){   // on(e): whether this finger steers here; middle(): the x that parts left from right
  const side=e=>e.clientX<middle()?'left':'right';
  el.addEventListener('pointerdown',e=>{ if(!on(e)) return; e.preventDefault(); touchMode=true; initAudio();
    steerHeld.set(e.pointerId,side(e)); try{ el.setPointerCapture(e.pointerId); }catch(_){} syncTouch(); });
  el.addEventListener('pointermove',e=>{ const s=steerHeld.get(e.pointerId); if(!s) return;
    const over=sides()&&document.elementFromPoint(e.clientX,e.clientY);
    if(over&&over.closest('#tDrift')){ steerHeld.delete(e.pointerId); steerLifted(s); touchHeld.set(e.pointerId,'drift'); driftPressed(); syncTouch(); return; }   // slid onto DRIFT: it drifts, turning on
    if(side(e)!==s){ steerHeld.set(e.pointerId,side(e)); syncTouch(); } });
  const lift=e=>{ const s=steerHeld.get(e.pointerId);
    if(s){ steerHeld.delete(e.pointerId); steerLifted(s); syncTouch(); } else if(touchHeld.delete(e.pointerId)) syncTouch(); };   // or a thumb slid onto DRIFT
  for(const t of ['pointerup','pointercancel','lostpointercapture']) el.addEventListener(t,lift);
}
steerSurface($('tPad'), ()=>!stickOn(), ()=>{ const l=$('tLeft').getBoundingClientRect(), r=$('tRight').getBoundingClientRect(); return (l.right+r.left)/2; });
steerSurface($('gl'), e=>e.pointerType!=='mouse'&&sides()&&state==='race', ()=>innerWidth/2);
/* The joystick, with Steering on Joystick: a thumb on the pad under it, on the disc or near it, grabs the disc, the last one down deciding.
   The disc follows it within the circle, and the thumb's distance from the middle, across and up or down, steers and opens the gas or the
   brake (readInput): nothing near the middle, then more and more, all of it from 0.6 of the circle's radius. Across and up are counted
   apart, so that a thumb past the circle up and to the side steers and accelerates fully at once. Let go, the disc comes back */
const STICK = {dead:0.12, full:0.6, travel:0.66};   // of the circle's radius: no effect within dead, all of it from full; the disc's middle goes up to travel
const stickAxis = v => { const a=Math.abs(v); return a<=STICK.dead ? 0 : Math.sign(v)*Math.min(1,(a-STICK.dead)/(STICK.full-STICK.dead)); };
function syncStick(){
  const p=[...stickHeld.values()].pop(), el=$('tStick'), r=el.getBoundingClientRect(), R=r.width/2;
  let dx=0, dy=0; if(p&&R>0){ dx=p.x-(r.left+R); dy=p.y-(r.top+R); }
  stick.x=R>0?stickAxis(dx/R):0; stick.y=R>0?stickAxis(-dy/R):0;
  const d=Math.hypot(dx,dy), k=d>STICK.travel*R?STICK.travel*R/d:1;
  $('tKnob').style.transform=p?'translate('+(dx*k).toFixed(1)+'px,'+(dy*k).toFixed(1)+'px)':'';
  el.classList.toggle('on',!!p);
}
{ const pad=$('tPad');
  pad.addEventListener('pointerdown',e=>{ if(!stickOn()) return; e.preventDefault(); touchMode=true; initAudio();
    stickHeld.set(e.pointerId,{x:e.clientX, y:e.clientY}); try{ pad.setPointerCapture(e.pointerId); }catch(_){} syncStick(); });
  pad.addEventListener('pointermove',e=>{ const p=stickHeld.get(e.pointerId); if(!p) return; p.x=e.clientX; p.y=e.clientY; syncStick(); });
  for(const t of ['pointerup','pointercancel','lostpointercapture']) pad.addEventListener(t,e=>{ if(stickHeld.delete(e.pointerId)) syncStick(); }); }
document.querySelectorAll('#touch .tb').forEach(el=>{ const k=el.dataset.k;   // on-screen buttons for touch screens (◀ ▶ only show: the pad takes their touches)
  el.oncontextmenu=e=>e.preventDefault();
  el.onpointerdown=e=>{ e.preventDefault(); touchMode=true; initAudio();
    if(k==='item') playerItem(); else if(k==='whistle') playerWhistle(); else if(k==='pause') setPaused(!paused);
    else { touchHeld.set(e.pointerId,k); if(k==='drift') driftPressed(); syncTouch(); }
    try{ el.setPointerCapture(e.pointerId); }catch(_){} };
  el.onpointermove=e=>{ const held=touchHeld.get(e.pointerId); if(!held) return;   // on the other button of its pair, the finger holds that one; off both, it keeps its own
    const over=document.elementFromPoint(e.clientX,e.clientY), to=over&&over.closest('#touch .tb');
    if(to&&to.dataset.k===PAIR[held]){ touchHeld.set(e.pointerId,PAIR[held]); if(PAIR[held]==='drift') driftPressed(); syncTouch(); } };
  el.onpointerup=el.onpointercancel=el.onlostpointercapture=e=>{ if(touchHeld.delete(e.pointerId)) syncTouch(); };
});
$('optsBtn').onclick=()=>{ initAudio(); $('opts').style.display='flex'; syncClouds(); }; $('optsClose').onclick=()=>{ $('opts').style.display='none'; };
/* the touch controls page, from the options: meanwhile the race display shows its touch buttons, where a race has them */
function showTouchCtl(){ initAudio(); const g=$('game'); g.dataset.was=g.style.display; g.style.display='block'; g.className=touchClass()+' preview'; $('tctl').style.display='flex'; syncClouds(); }
function closeTouchCtl(){ const g=$('game'); $('tctl').style.display='none'; g.classList.remove('preview'); g.style.display=g.dataset.was||''; }
$('tctlBtn').onclick=showTouchCtl; $('tctlClose').onclick=closeTouchCtl;
$('howBtn').onclick=()=>{ showKeyLetters(); $('howto').style.display='flex'; syncClouds(); }; $('howClose').onclick=()=>{ $('howto').style.display='none'; };
$('pResume').onclick=()=>setPaused(false); $('pRestart').onclick=()=>{ setPaused(false); launchRace(); }; $('pQuit').onclick=()=>toMenu();
/* full screen, from the home screen and the pause page, where the browser allows it (not on an iPhone) */
const fullEl=()=>document.fullscreenElement||document.webkitFullscreenElement||null;
function syncFull(){ const ok=!!(document.fullscreenEnabled||document.webkitFullscreenEnabled), on=!!fullEl();
  document.querySelectorAll('.fullBtn').forEach(b=>{ b.hidden=!ok; const t=on?'EXIT FULL SCREEN':'FULL SCREEN'; b.innerHTML='⛶<span class="flabel"> '+t+'</span>'; b.title=b.ariaLabel=t[0]+t.slice(1).toLowerCase(); }); }   // the home screen of a small screen shows only the sign
document.querySelectorAll('.fullBtn').forEach(b=>b.onclick=()=>{ initAudio(); sfx.click(); const d=document, el=d.documentElement;
  const r=fullEl() ? (d.exitFullscreen||d.webkitExitFullscreen).call(d) : (el.requestFullscreen||el.webkitRequestFullscreen).call(el);
  if(r&&r.catch) r.catch(()=>{ if(fullEl()) return; b.textContent='⛶ CLICK FOR FULL SCREEN'; setTimeout(syncFull,3000); }); });   // a controller's button does not count: the browser waits for a click, a tap or a key
for(const ev of ['fullscreenchange','webkitfullscreenchange']) document.addEventListener(ev,()=>{ syncFull(); if(!fullEl()&&state==='race'&&!paused) setPaused(true); });   // leaving full screen during a race (Esc, the back gesture) pauses it
syncFull();
/* a question in a page of the game rather than in the browser's own box, which a controller cannot answer and which shows outside the game */
let askThen=null;
function ask(text,yes,then){
  $('askText').textContent=text; $('askYes').textContent=yes; askThen=then; $('ask').style.display='flex';
  if(document.activeElement&&document.activeElement.blur) document.activeElement.blur();   // Enter and Space for the page, not for the button that asked
  navShow(false);
}
function answerAsk(yes){ const then=askThen; askThen=null; $('ask').style.display='none'; navShow(false); if(yes&&then) then(); }
$('askNo').onclick=()=>answerAsk(false); $('askYes').onclick=()=>answerAsk(true);
$('clearRec').onclick=()=>ask('Delete every Hall of Fame time and every ghost?','DELETE',()=>{
  hofData={}; try{ localStorage.removeItem(HOF_KEY); localStorage.removeItem(HOF_OLD); localStorage.removeItem(HOLLOW_KEY); TRACKS.forEach((t,i)=>localStorage.removeItem(ghostKey(i))); }catch(e){} recCache.ti=-1; if(window.refreshMenu) refreshMenu(); });
const isSaveKey = k => typeof k==='string' && k.startsWith('ssr_');
function exportSaveData(){
  const data={};
  try{ for(let i=0;i<localStorage.length;i++){ const k=localStorage.key(i); if(isSaveKey(k)) data[k]=localStorage.getItem(k); } }catch(e){}
  const payload=JSON.stringify({app:'Sodor Steam Racers', version:1, exported:new Date().toISOString(), data}, null, 2);
  const blob=new Blob([payload],{type:'application/json'}), url=URL.createObjectURL(blob);
  const a=document.createElement('a'); a.href=url; a.download='sodor-steam-racers-save-'+new Date().toISOString().slice(0,10)+'.json';
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(url),1000);
  const b=$('exportSave'); if(b){ const prev=b.textContent; b.textContent='✓ EXPORTED'; setTimeout(()=>{ if(b.textContent==='✓ EXPORTED') b.textContent=prev; }, 1800); }
}
function importSaveText(txt){
  let parsed; try{ parsed=JSON.parse(txt); }catch(e){ return ask('That file is not a valid Sodor Steam Racers save.','OK',null); }
  const data=parsed&&typeof parsed==='object'&&(parsed.data&&typeof parsed.data==='object'?parsed.data:parsed);
  const keys=Object.keys(data||{}).filter(k=>isSaveKey(k)&&typeof data[k]==='string');
  if(!keys.length) return ask('No Sodor Steam Racers save data was found in that file.','OK',null);
  ask('Import '+keys.length+' saved item'+(keys.length>1?'s':'')+' and overwrite matching progress on this device?','IMPORT',()=>{
    try{ for(const k of keys) localStorage.setItem(k, data[k]); }catch(e){}
    if(typeof loadAchs==='function') achData=loadAchs();
    hofData=null; recCache.ti=-1;
    try{ $('who').value=localStorage.getItem('ssr_name')||''; }catch(e){}
    try{ if(localStorage.getItem(TIMOTHY_KEY)==='1'&&typeof addTimothy==='function') addTimothy(false); }catch(e){}
    try{ if(localStorage.getItem(SHED17_KEY)==='1'&&typeof addShed17==='function') addShed17(false); }catch(e){}
    try{ if(localStorage.getItem(COLDY_KEY)==='1'&&typeof addColdyFell==='function') addColdyFell(false); }catch(e){}
    if(window.refreshMenu) refreshMenu();
    setTimeout(()=>ask('Imported '+keys.length+' saved item'+(keys.length>1?'s':'')+'. Reload the page to apply graphics, audio and control settings.','OK',null), 0);
  });
}
$('exportSave').onclick=()=>{ initAudio(); sfx.click(); exportSaveData(); };
$('importSave').onclick=()=>{ initAudio(); sfx.click(); $('importFile').value=''; $('importFile').click(); };
$('importFile').onchange=e=>{ const f=e.target.files&&e.target.files[0]; if(!f) return; const r=new FileReader(); r.onload=()=>importSaveText(String(r.result||'')); r.readAsText(f); };
$('mvol').value=Math.round(settings.musicVol*100); $('svol').value=Math.round(settings.sfxVol*100);
$('mvol').oninput=()=>{ settings.musicVol=clamp($('mvol').value/100,0,1); saveSettings(); syncMusicGain(); };
$('svol').oninput=()=>{ settings.sfxVol=clamp($('svol').value/100,0,1); saveSettings(); applyVolumes(); };
$('svol').onchange=()=>sfx.pickup();

/* ---------- cloud titles ---------- */
let cloudSeq=0, cloudEls=[];
function superPt(ax,ay,t){ const c=Math.cos(t), s=Math.sin(t); return [ax*Math.sign(c)*Math.pow(Math.abs(c),2/2.8), ay*Math.sign(s)*Math.pow(Math.abs(s),2/2.8)]; }
function drawCloud(el){
  const txt=el&&el.querySelector('.ctext'), svg=el&&el.querySelector('.ccloud');
  if(!txt||!svg) return;
  const r=txt.getBoundingClientRect(); if(r.width<1||r.height<1) return;
  const tw=r.width, th=r.height;
  if(el._cw&&Math.abs(el._cw-tw)<0.6&&Math.abs(el._ch-th)<0.6) return;
  el._cw=tw; el._ch=th;
  const compact=el.classList.contains('mtitle');
  const rBase=compact?clamp(th*0.50,12.5,17):clamp(th*0.36,17,28);
  const borderW=clamp(rBase*0.30,4.2,8.5), rimW=Math.max(1.6,borderW*0.25);
  const marginX=Math.max(compact?16:24,rBase*1.05), marginY=Math.max(compact?8:11,rBase*0.48);
  let rxSafe=Math.max(tw/2+marginX,rBase*1.9), rySafe=Math.max(th/2+marginY,rBase*1.1);
  const sx=tw/2+marginX*0.35, sy=th/2+marginY*0.62, u=Math.pow(sx/rxSafe,2.8)+Math.pow(sy/rySafe,2.8);
  if(u>0.90){ const sc=Math.pow(u/0.90,1/2.8); rxSafe*=sc; rySafe*=sc; }
  const ax=Math.max(4,rxSafe-0.62*rBase), ay=Math.max(2,rySafe-0.62*rBase);
  const M=240, xs=new Float64Array(M+1), ys=new Float64Array(M+1), ts=new Float64Array(M+1), len=new Float64Array(M+1);
  for(let i=0;i<=M;i++){ const t=i/M*Math.PI*2, p=superPt(ax,ay,t); xs[i]=p[0]; ys[i]=p[1]; ts[i]=t; if(i>0) len[i]=len[i-1]+Math.hypot(xs[i]-xs[i-1],ys[i]-ys[i-1]); }
  const perim=len[M], N=Math.max(14,Math.round(perim/(1.16*rBase))), puffs=[];
  let minX=1e9, maxX=-1e9, minY=1e9, maxY=-1e9, k=0;
  for(let i=0;i<N;i++){
    const d=((i+0.35)/N)*perim; while(k<M-1&&len[k+1]<d) k++;
    const f=(d-len[k])/(len[k+1]-len[k]||1), cx=xs[k]+(xs[k+1]-xs[k])*f, cy=ys[k]+(ys[k+1]-ys[k])*f, t=ts[k]+(ts[k+1]-ts[k])*f;
    const pr=rBase*clamp(0.94+0.14*Math.abs(Math.sin(t))+0.08*Math.sin(i*2.1+0.5)+0.05*Math.cos(i*3.4),0.88,1.22);
    puffs.push({cx,cy,r:pr});
    minX=Math.min(minX,cx-pr-borderW); maxX=Math.max(maxX,cx+pr+borderW);
    minY=Math.min(minY,cy-pr-borderW); maxY=Math.max(maxY,cy+pr+borderW);
  }
  const pL=Math.ceil(-minX-tw/2), pR=Math.ceil(maxX-tw/2), pT=Math.ceil(-minY-th/2), pB=Math.ceil(maxY-th/2);
  el.style.padding=pT+'px '+pR+'px '+pB+'px '+pL+'px';
  const W=pL+tw+pR, H=pT+th+pB, ox=pL+tw/2, oy=pT+th/2;
  const cid=el.dataset.cid||(el.dataset.cid='cg'+(cloudSeq++)), rimId=cid+'r', bandId=cid+'b';
  const corePts=[]; for(let i=0;i<48;i++){ const p=superPt(ax+rBase*0.42,ay+rBase*0.42,i/48*Math.PI*2); corePts.push((i?'L':'M')+p[0].toFixed(1)+' '+p[1].toFixed(1)); }
  const corePath=corePts.join('')+'Z';
  const layer=(dr,fill,extra)=>'<g fill="'+fill+'" transform="translate('+ox.toFixed(1)+','+oy.toFixed(1)+')">'+(extra?'<path d="'+corePath+'"/>':'')+puffs.map(p=>'<circle cx="'+p.cx.toFixed(1)+'" cy="'+p.cy.toFixed(1)+'" r="'+(p.r+dr).toFixed(1)+'"/>').join('')+'</g>';
  svg.setAttribute('viewBox','0 0 '+W.toFixed(1)+' '+H.toFixed(1));
  svg.innerHTML='<defs>'
    +'<linearGradient id="'+rimId+'" gradientUnits="userSpaceOnUse" x1="0" y1="'+minY.toFixed(1)+'" x2="0" y2="'+maxY.toFixed(1)+'"><stop offset="0%" stop-color="#38c5ff"/><stop offset="100%" stop-color="#008ae0"/></linearGradient>'
    +'<linearGradient id="'+bandId+'" gradientUnits="userSpaceOnUse" x1="0" y1="'+minY.toFixed(1)+'" x2="0" y2="'+maxY.toFixed(1)+'"><stop offset="0%" stop-color="#0091e3"/><stop offset="100%" stop-color="#006dc0"/></linearGradient>'
    +'</defs>'+layer(borderW,'url(#'+rimId+')',false)+layer(borderW-rimW,'url(#'+bandId+')',false)+layer(0,'#ffffff',true);
}
function syncClouds(){ for(const el of cloudEls) drawCloud(el); }
function setTitle(el,text){
  const txt=el.querySelector('.ctext');
  if(txt){ if(txt.textContent!==text){ txt.textContent=text; el._cw=0; } }
  else if(el.textContent!==text) el.textContent=text;
  drawCloud(el);
}
function initClouds(){
  // a title whose text changes size: its cloud redrawn just after, as drawn within the observer's call, its new padding could resize the text
  // again in the same frame, which Safari reports as an error
  const ro=typeof ResizeObserver!=='undefined'?new ResizeObserver(es=>{ const els=es.map(e=>e.target.parentNode); setTimeout(()=>{ for(const el of els) drawCloud(el); }); }):null;
  cloudEls=[...document.querySelectorAll('h1, .mtitle')];
  for(const el of cloudEls){
    let txt=el.querySelector('.ctext');
    if(!txt){ txt=document.createElement('span'); txt.className='ctext'; txt.textContent=el.textContent; el.textContent=''; el.appendChild(txt); }
    if(!el.querySelector('.ccloud')){ const svg=document.createElementNS('http://www.w3.org/2000/svg','svg'); svg.setAttribute('class','ccloud'); svg.setAttribute('aria-hidden','true'); el.insertBefore(svg,txt); }
    if(ro) ro.observe(txt);
    drawCloud(el);
  }
  addEventListener('resize',syncClouds);
}

